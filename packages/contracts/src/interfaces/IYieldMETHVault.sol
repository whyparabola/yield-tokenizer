// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IYieldMETHVault
 * @notice ERC-4626 compliant vault for mETH yield tokenization
 * @dev Defines the interface for YieldMETHVault contract
 */
interface IYieldMETHVault {
    /**
     * @notice Emitted when mETH is deposited
     * @param caller Address that called deposit
     * @param owner Address that owns the shares
     * @param assets Amount of mETH deposited
     * @param shares Amount of yMETH shares minted
     */
    event Deposit(
        address indexed caller,
        address indexed owner,
        uint256 assets,
        uint256 shares
    );

    /**
     * @notice Emitted when yMETH shares are withdrawn
     * @param caller Address that called withdraw
     * @param receiver Address that receives the mETH
     * @param owner Address that owned the shares
     * @param assets Amount of mETH withdrawn
     * @param shares Amount of yMETH shares burned
     */
    event Withdraw(
        address indexed caller,
        address indexed receiver,
        address indexed owner,
        uint256 assets,
        uint256 shares
    );

    /**
     * @notice Emitted when yield is claimed
     * @param user Address claiming yield
     * @param amount Amount of mETH yield claimed
     */
    event YieldClaimed(address indexed user, uint256 amount);

    /**
     * @notice Emitted when yield stream is started
     * @param user Address starting the stream
     * @param streamId ID of created stream
     * @param rate Yield rate per second
     */
    event YieldStreamStarted(
        address indexed user,
        uint256 indexed streamId,
        uint256 rate
    );

    /**
     * @notice Emitted when exchange rate is updated
     * @param oldRate Previous exchange rate
     * @param newRate New exchange rate
     */
    event ExchangeRateUpdated(uint256 oldRate, uint256 newRate);

    /**
     * @notice User yield information
     * @param entryExchangeRate Exchange rate when user deposited
     * @param yieldDebt Yield already accounted for
     * @param lastClaimTime Last time user claimed yield
     */
    struct UserYieldInfo {
        uint256 entryExchangeRate;
        uint256 yieldDebt;
        uint256 lastClaimTime;
    }

    /**
     * @notice Deposit mETH into vault, receive yMETH shares
     * @param assets Amount of mETH to deposit
     * @param receiver Address to receive yMETH shares
     * @return shares Amount of yMETH shares minted
     */
    function deposit(
        uint256 assets,
        address receiver
    ) external returns (uint256 shares);

    /**
     * @notice Withdraw mETH from vault by burning yMETH shares
     * @param assets Amount of mETH to withdraw
     * @param receiver Address to receive mETH
     * @param owner Address that owns the shares
     * @return shares Amount of yMETH shares burned
     */
    function withdraw(
        uint256 assets,
        address receiver,
        address owner
    ) external returns (uint256 shares);

    /**
     * @notice Withdraw all assets including accrued yield
     * @param receiver Address to receive mETH
     * @return totalWithdrawn Total mETH withdrawn (principal + yield)
     */
    function withdrawAll(address receiver)
        external
        returns (uint256 totalWithdrawn);

    /**
     * @notice Claim accumulated yield
     * @return yieldAmount Amount of mETH yield claimed
     */
    function claimAccruedYield() external returns (uint256 yieldAmount);

    /**
     * @notice View unclaimed yield for a user
     * @param user Address to check
     * @return Unclaimed yield amount
     */
    function getAccruedYield(address user) external view returns (uint256);

    /**
     * @notice Start a continuous yield stream
     * @param streamAmount Amount of mETH to stream
     * @param streamRate Yield rate per second
     * @return streamId ID of created stream
     */
    function startYieldStream(uint256 streamAmount, uint256 streamRate)
        external
        returns (uint256 streamId);

    /**
     * @notice Get total assets (mETH) in vault
     * @return Total mETH balance
     */
    function totalAssets() external view returns (uint256);

    /**
     * @notice Get user's yield info
     * @param user Address to query
     * @return User's yield information
     */
    function getUserYieldInfo(address user)
        external
        view
        returns (UserYieldInfo memory);
}
