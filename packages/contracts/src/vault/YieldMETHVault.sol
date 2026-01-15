// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "../interfaces/IMETHToken.sol";
import "../interfaces/IYieldOracle.sol";
import "../interfaces/IYieldStreamer.sol";
import "../interfaces/IYieldMETHVault.sol";
import "../Constants.sol";

/**
 * @title YieldMETHVault
 * @notice ERC-4626 compliant vault for mETH yield tokenization
 * @dev Accepts mETH deposits, mints yMETH shares, tracks yield accrual, enables yield claiming/streaming
 */
contract YieldMETHVault is ERC20, ReentrancyGuard, IYieldMETHVault {
    /// ===== State Variables =====

    /// @notice mETH token contract (immutable)
    IMETHToken public immutable mETH;

    /// @notice YieldOracle contract
    IYieldOracle public oracle;

    /// @notice YieldStreamer contract
    IYieldStreamer public streamer;

    /// @notice Cumulative yield per share (scaled by PRECISION)
    uint256 public cumulativeYieldPerShare;

    /// @notice Last recorded mETH exchange rate
    uint256 public lastExchangeRate;

    /// @notice Last time yield accounting was updated
    uint256 public lastUpdateTimestamp;

    /// @notice User yield information mapping
    mapping(address => UserYieldInfo) public userYieldInfo;

    /// @notice Flash loan protection: last deposit block per user
    mapping(address => uint256) public lastDepositBlock;

    /// ===== Errors =====
    error InvalidMETHAddress();
    error InvalidOracleAddress();
    error InvalidStreamerAddress();
    error DepositTooSmall();
    error InsufficientBalance();
    error SameBlockDeposit();
    error NoYieldToClaim();
    error ExceedsMaxWithdraw();
    error InsufficientAllowance();

    /// ===== Constructor =====

    /**
     * @notice Initialize YieldMETHVault
     * @param _mETH Address of mETH token
     * @param _oracle Address of YieldOracle
     * @param _streamer Address of YieldStreamer
     */
    constructor(
        address _mETH,
        address _oracle,
        address _streamer
    ) ERC20("Yield mETH", "yMETH") {
        if (_mETH == address(0)) revert InvalidMETHAddress();
        if (_oracle == address(0)) revert InvalidOracleAddress();
        if (_streamer == address(0)) revert InvalidStreamerAddress();

        mETH = IMETHToken(_mETH);
        oracle = IYieldOracle(_oracle);
        streamer = IYieldStreamer(_streamer);

        // Initialize with oracle's current rate
        lastExchangeRate = oracle.getExchangeRate();
        cumulativeYieldPerShare = 0;
        lastUpdateTimestamp = block.timestamp;
    }

    /// ===== External Functions =====

    /**
     * @notice Deposit mETH into vault, receive yMETH shares
     * @param assets Amount of mETH to deposit
     * @param receiver Address to receive yMETH shares
     * @return shares Amount of yMETH shares minted
     *
     * Preconditions:
     * - assets >= MIN_DEPOSIT
     * - receiver != address(0)
     * - msg.sender has mETH balance >= assets
     * - msg.sender approved vault for >= assets
     * - block.number > lastDepositBlock[msg.sender]
     *
     * Postconditions:
     * - balanceOf(receiver) increases by shares
     * - totalAssets() increases by assets
     * - totalSupply() increases by shares
     * - userYieldInfo[receiver] initialized/updated
     */
    function deposit(uint256 assets, address receiver)
        external
        nonReentrant
        returns (uint256 shares)
    {
        // Validate inputs
        if (assets < MIN_DEPOSIT) revert DepositTooSmall();
        if (receiver == address(0)) revert InvalidMETHAddress();

        // Flash loan protection
        if (block.number == lastDepositBlock[msg.sender]) {
            revert SameBlockDeposit();
        }

        // Update yield accounting before deposit
        _updateYieldAccounting();

        // Calculate shares
        uint256 totalAssetsBefore = totalAssets();
        if (totalAssetsBefore == 0) {
            shares = assets;
        } else {
            shares = (assets * totalSupply()) / totalAssetsBefore;
        }

        // Transfer mETH from sender to vault
        require(
            mETH.transferFrom(msg.sender, address(this), assets),
            "Transfer failed"
        );

        // Mint yMETH shares
        _mint(receiver, shares);

        // Initialize/update user yield tracking
        UserYieldInfo storage info = userYieldInfo[receiver];
        info.entryExchangeRate = lastExchangeRate;
        info.yieldDebt = (cumulativeYieldPerShare * shares) / PRECISION;
        info.lastClaimTime = block.timestamp;

        // Record deposit block for flash loan protection
        lastDepositBlock[msg.sender] = block.number;

        emit Deposit(msg.sender, receiver, assets, shares);
    }

    /**
     * @notice Withdraw mETH from vault by burning yMETH shares
     * @param assets Amount of mETH to withdraw
     * @param receiver Address to receive mETH
     * @param owner Address that owns the shares
     * @return shares Amount of yMETH shares burned
     *
     * Preconditions:
     * - assets > 0
     * - assets <= maxWithdraw(owner)
     * - receiver != address(0)
     * - msg.sender == owner OR has allowance from owner
     * - block.number > lastDepositBlock[owner]
     *
     * Postconditions:
     * - balanceOf(owner) decreases by shares
     * - totalAssets() decreases by assets
     * - totalSupply() decreases by shares
     * - receiver receives mETH
     */
    function withdraw(
        uint256 assets,
        address receiver,
        address owner
    ) external nonReentrant returns (uint256 shares) {
        // Validate inputs
        if (assets == 0) revert DepositTooSmall();
        if (receiver == address(0)) revert InvalidMETHAddress();

        uint256 maxWithdrawAmount = maxWithdraw(owner);
        if (assets > maxWithdrawAmount) revert ExceedsMaxWithdraw();

        // Flash loan protection
        if (block.number == lastDepositBlock[owner]) {
            revert SameBlockDeposit();
        }

        // Check allowance if caller != owner
        if (msg.sender != owner) {
            uint256 allowed = allowance(owner, msg.sender);
            if (allowed < assets) revert InsufficientAllowance();
            _approve(owner, msg.sender, allowed - assets);
        }

        // Update yield accounting before withdrawal
        _updateYieldAccounting();

        // Calculate shares (round up to favor vault)
        uint256 totalAssetsBefore = totalAssets();
        shares = (assets * totalSupply() + totalAssetsBefore - 1) / totalAssetsBefore;

        // Burn yMETH shares
        _burn(owner, shares);

        // Transfer mETH to receiver
        require(mETH.transfer(receiver, assets), "Transfer failed");

        emit Withdraw(msg.sender, receiver, owner, assets, shares);
    }

    /**
     * @notice Withdraw all assets including accrued yield
     * @param receiver Address to receive mETH
     * @return totalWithdrawn Total mETH withdrawn (principal + yield)
     *
     * Preconditions:
     * - receiver != address(0)
     * - balanceOf(msg.sender) > 0
     * - block.number > lastDepositBlock[msg.sender]
     *
     * Postconditions:
     * - All user shares burned
     * - All accrued yield claimed and withdrawn
     * - receiver receives total mETH (principal + yield)
     * - balanceOf(msg.sender) == 0
     */
    function withdrawAll(address receiver)
        external
        nonReentrant
        returns (uint256 totalWithdrawn)
    {
        if (receiver == address(0)) revert InvalidMETHAddress();

        uint256 userShares = balanceOf(msg.sender);
        if (userShares == 0) revert NoYieldToClaim();

        // Flash loan protection
        if (block.number == lastDepositBlock[msg.sender]) {
            revert SameBlockDeposit();
        }

        // Update yield accounting first
        _updateYieldAccounting();

        // Calculate claimable amounts
        UserYieldInfo storage info = userYieldInfo[msg.sender];
        uint256 accumulatedYield = (cumulativeYieldPerShare * userShares) / PRECISION;
        uint256 yieldToClaim = accumulatedYield - info.yieldDebt;
        uint256 maxPrincipal = maxWithdraw(msg.sender);

        // Claim yield first
        if (yieldToClaim > 0) {
            info.yieldDebt = accumulatedYield;
            info.lastClaimTime = block.timestamp;
            require(mETH.transfer(msg.sender, yieldToClaim), "Yield transfer failed");
            emit YieldClaimed(msg.sender, yieldToClaim);
        }

        // Withdraw principal (shares will be burned, user gets mETH)
        if (maxPrincipal > 0) {
            // Calculate exact shares to burn for the principal amount
            uint256 totalAssetsBefore = totalAssets();
            uint256 sharesToBurn = (maxPrincipal * totalSupply() + totalAssetsBefore - 1) / totalAssetsBefore;

            // Safety check - don't burn more than user has
            if (sharesToBurn > userShares) {
                sharesToBurn = userShares;
                maxPrincipal = (sharesToBurn * totalAssetsBefore) / totalSupply();
            }

            _burn(msg.sender, sharesToBurn);
            require(mETH.transfer(receiver, maxPrincipal), "Principal transfer failed");
            emit Withdraw(msg.sender, receiver, msg.sender, maxPrincipal, sharesToBurn);
        }

        totalWithdrawn = yieldToClaim + maxPrincipal;

        // Safety check: ensure user has no remaining balance
        require(balanceOf(msg.sender) == 0, "WithdrawAll: remaining balance");
    }

    /**
     * @notice Claim accumulated yield
     * @return yieldAmount Amount of mETH yield claimed
     *
     * Preconditions:
     * - balanceOf(msg.sender) > 0
     * - getAccruedYield(msg.sender) > 0
     *
     * Postconditions:
     * - userYieldInfo[msg.sender].yieldDebt updated
     * - userYieldInfo[msg.sender].lastClaimTime updated
     * - msg.sender receives yieldAmount of mETH
     * - totalAssets() decreases by yieldAmount
     */
    function claimAccruedYield() external nonReentrant returns (uint256 yieldAmount) {
        // Update yield accounting
        _updateYieldAccounting();

        uint256 userShares = balanceOf(msg.sender);
        if (userShares == 0) revert NoYieldToClaim();

        // Calculate user's accrued yield
        uint256 accumulatedYield = (cumulativeYieldPerShare * userShares) / PRECISION;
        UserYieldInfo storage info = userYieldInfo[msg.sender];
        yieldAmount = accumulatedYield - info.yieldDebt;

        if (yieldAmount == 0) revert NoYieldToClaim();

        // Update user yield tracking
        info.yieldDebt = accumulatedYield;
        info.lastClaimTime = block.timestamp;

        // Transfer mETH to user
        require(mETH.transfer(msg.sender, yieldAmount), "Transfer failed");

        emit YieldClaimed(msg.sender, yieldAmount);
    }

    /**
     * @notice Start a continuous yield stream
     * @param streamAmount Amount of mETH to stream
     * @param streamRate Yield rate per second
     * @return streamId ID of created stream
     *
     * Creates a stream for msg.sender at specified rate and amount,
     * using their accrued yield as the stream balance
     */
    function startYieldStream(uint256 streamAmount, uint256 streamRate)
        external
        nonReentrant
        returns (uint256 streamId)
    {
        require(streamRate > 0, "Stream rate must be positive");
        require(streamAmount > 0, "Stream amount must be positive");

        // Get user's accrued yield
        _updateYieldAccounting();

        uint256 userShares = balanceOf(msg.sender);
        uint256 accumulatedYield = (cumulativeYieldPerShare * userShares) / PRECISION;
        UserYieldInfo storage info = userYieldInfo[msg.sender];
        uint256 availableYield = accumulatedYield - info.yieldDebt;

        require(availableYield >= streamAmount, "Insufficient accrued yield");

        // Calculate duration based on stream amount and rate
        uint256 duration = streamAmount / streamRate;
        if (duration == 0) revert DepositTooSmall();

        // Update user yield tracking (only deduct streamed amount)
        info.yieldDebt = accumulatedYield - (availableYield - streamAmount);
        info.lastClaimTime = block.timestamp;

        // Approve streamer to use mETH
        mETH.approve(address(streamer), streamAmount);

        // Create stream via streamer
        streamId = streamer.createStream(msg.sender, streamRate, duration);

        emit YieldStreamStarted(msg.sender, streamId, streamRate);
    }

    /// ===== View Functions =====

    /**
     * @notice Get total mETH assets in vault
     * @return Total mETH balance
     */
    function totalAssets() public view returns (uint256) {
        return mETH.balanceOf(address(this));
    }

    /**
     * @notice Get accrued yield for a user
     * @param user Address to check
     * @return Unclaimed yield amount
     */
    function getAccruedYield(address user) external view returns (uint256) {
        uint256 shares = balanceOf(user);
        if (shares == 0) return 0;

        uint256 accumulatedYield = (cumulativeYieldPerShare * shares) / PRECISION;
        return accumulatedYield - userYieldInfo[user].yieldDebt;
    }

    /**
     * @notice Get user's yield information
     * @param user Address to query
     * @return User's yield information
     */
    function getUserYieldInfo(address user)
        external
        view
        returns (UserYieldInfo memory)
    {
        return userYieldInfo[user];
    }

    /**
     * @notice Get maximum amount that can be withdrawn
     * @param owner Address to check
     * @return Maximum withdrawable amount
     */
    function maxWithdraw(address owner) public view returns (uint256) {
        uint256 shares = balanceOf(owner);
        return (shares * totalAssets()) / totalSupply();
    }

    /// ===== Internal Functions =====

    /**
     * @notice Update cumulative yield based on exchange rate changes
     * @dev Called before deposits, withdrawals, and claims
     *
     * Postconditions:
     * - lastExchangeRate updated to current rate
     * - cumulativeYieldPerShare increased proportionally
     * - lastUpdateTimestamp == block.timestamp
     */
    function _updateYieldAccounting() internal {
        uint256 newRate = oracle.getExchangeRate();

        // No yield accrued if rate didn't increase
        if (newRate <= lastExchangeRate) {
            lastUpdateTimestamp = block.timestamp;
            return;
        }

        uint256 rateDelta = newRate - lastExchangeRate;
        uint256 currentTotalAssets = totalAssets();

        // Only update yield per share if vault has assets
        if (currentTotalAssets > 0) {
            uint256 yieldPerShare = (rateDelta * PRECISION) / currentTotalAssets;
            cumulativeYieldPerShare += yieldPerShare;
        }

        lastExchangeRate = newRate;
        lastUpdateTimestamp = block.timestamp;

        emit ExchangeRateUpdated(newRate - rateDelta, newRate);
    }

    /// ===== Decimals =====

    /**
     * @notice Return decimals matching mETH
     * @return Number of decimals (18)
     */
    function decimals() public pure override returns (uint8) {
        return 18;
    }
}
