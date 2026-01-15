// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title MockMETH
 * @notice Mock Mantle Staked ETH token for testnet testing
 * @dev Mimics the real mETH token behavior but allows easy minting for testing
 *
 * Features:
 * - Standard ERC20 functionality
 * - Public mint function (anyone can mint on testnet)
 * - Owner-controlled faucet
 * - totalControlledETH() for compatibility with real mETH
 * - Exchange rate simulation
 */
contract MockMETH is ERC20, Ownable {
    // ============================================
    // STATE VARIABLES
    // ============================================

    /// @notice Simulated total controlled ETH (for exchange rate calculation)
    uint256 private _totalControlledETH;

    /// @notice Maximum tokens that can be minted per faucet request
    uint256 public faucetAmount;

    /// @notice Cooldown period between faucet requests (in seconds)
    uint256 public faucetCooldown;

    /// @notice Mapping to track last faucet claim time per address
    mapping(address => uint256) public lastFaucetClaim;

    // ============================================
    // EVENTS
    // ============================================

    event FaucetClaimed(address indexed recipient, uint256 amount);
    event FaucetAmountUpdated(uint256 newAmount);
    event FaucetCooldownUpdated(uint256 newCooldown);
    event TotalControlledETHUpdated(uint256 newAmount);

    // ============================================
    // CONSTRUCTOR
    // ============================================

    /**
     * @notice Initialize MockMETH token
     * @dev Mints initial supply to deployer and sets up faucet
     */
    constructor() ERC20("Mock Mantle Staked ETH", "mETH") Ownable(msg.sender) {
        // Mint 10,000 mETH to deployer for initial liquidity
        _mint(msg.sender, 10_000 * 10**18);

        // Set initial totalControlledETH to match supply (1:1 ratio)
        _totalControlledETH = 10_000 * 10**18;

        // Faucet settings
        faucetAmount = 100 * 10**18; // 100 mETH per claim
        faucetCooldown = 1 hours; // 1 hour cooldown
    }

    // ============================================
    // PUBLIC MINT FUNCTIONS
    // ============================================

    /**
     * @notice Public mint function for testing
     * @dev Anyone can mint tokens on testnet - useful for development
     * @param to Address to mint tokens to
     * @param amount Amount of tokens to mint (in wei)
     */
    function mint(address to, uint256 amount) external {
        require(to != address(0), "Cannot mint to zero address");
        require(amount > 0, "Amount must be greater than 0");
        require(amount <= 1000 * 10**18, "Max 1000 mETH per mint");

        _mint(to, amount);

        // Increase totalControlledETH proportionally to maintain exchange rate
        _totalControlledETH += amount;
    }

    /**
     * @notice Faucet function - claim free testnet mETH
     * @dev Allows users to claim free tokens with cooldown period
     */
    function faucet() external {
        require(
            block.timestamp >= lastFaucetClaim[msg.sender] + faucetCooldown,
            "Faucet cooldown not elapsed"
        );

        lastFaucetClaim[msg.sender] = block.timestamp;
        _mint(msg.sender, faucetAmount);

        // Increase totalControlledETH proportionally
        _totalControlledETH += faucetAmount;

        emit FaucetClaimed(msg.sender, faucetAmount);
    }

    /**
     * @notice Batch mint to multiple addresses (for airdrops/testing)
     * @param recipients Array of addresses to mint to
     * @param amounts Array of amounts to mint (must match recipients length)
     */
    function batchMint(
        address[] calldata recipients,
        uint256[] calldata amounts
    ) external onlyOwner {
        require(
            recipients.length == amounts.length,
            "Arrays length mismatch"
        );
        require(recipients.length <= 100, "Max 100 recipients per batch");

        uint256 totalMinted;
        for (uint256 i = 0; i < recipients.length; i++) {
            require(recipients[i] != address(0), "Invalid recipient");
            require(amounts[i] > 0, "Invalid amount");

            _mint(recipients[i], amounts[i]);
            totalMinted += amounts[i];
        }

        // Increase totalControlledETH proportionally
        _totalControlledETH += totalMinted;
    }

    // ============================================
    // METH COMPATIBILITY FUNCTIONS
    // ============================================

    /**
     * @notice Get total ETH controlled by the protocol
     * @dev Required for compatibility with real mETH interface
     * @return Total controlled ETH amount
     */
    function totalControlledETH() external view returns (uint256) {
        return _totalControlledETH;
    }

    /**
     * @notice Calculate exchange rate (mETH to ETH)
     * @dev Returns rate scaled by 1e18 (PRECISION)
     * @return Exchange rate: totalControlledETH / totalSupply
     */
    function exchangeRate() external view returns (uint256) {
        uint256 supply = totalSupply();
        if (supply == 0) return 1e18; // 1:1 if no supply
        return (_totalControlledETH * 1e18) / supply;
    }

    // ============================================
    // ADMIN FUNCTIONS
    // ============================================

    /**
     * @notice Update faucet claim amount
     * @param newAmount New amount in wei
     */
    function setFaucetAmount(uint256 newAmount) external onlyOwner {
        require(newAmount > 0, "Amount must be greater than 0");
        require(newAmount <= 1000 * 10**18, "Max 1000 mETH");

        faucetAmount = newAmount;
        emit FaucetAmountUpdated(newAmount);
    }

    /**
     * @notice Update faucet cooldown period
     * @param newCooldown New cooldown in seconds
     */
    function setFaucetCooldown(uint256 newCooldown) external onlyOwner {
        require(newCooldown <= 24 hours, "Max 24 hours cooldown");

        faucetCooldown = newCooldown;
        emit FaucetCooldownUpdated(newCooldown);
    }

    /**
     * @notice Simulate yield accrual by increasing totalControlledETH
     * @dev Used to test yield calculation without waiting
     * @param additionalETH Amount of ETH to add (simulates staking rewards)
     */
    function simulateYieldAccrual(uint256 additionalETH) external onlyOwner {
        require(additionalETH > 0, "Amount must be greater than 0");

        _totalControlledETH += additionalETH;
        emit TotalControlledETHUpdated(_totalControlledETH);
    }

    /**
     * @notice Burn tokens (reduce supply)
     * @dev Useful for testing edge cases
     * @param amount Amount to burn
     */
    function burn(uint256 amount) external {
        _burn(msg.sender, amount);

        // Decrease totalControlledETH proportionally
        if (_totalControlledETH >= amount) {
            _totalControlledETH -= amount;
        }
    }

    /**
     * @notice Emergency drain function (owner only)
     * @dev Allows owner to withdraw any tokens sent by mistake
     */
    function emergencyWithdraw(address token, uint256 amount) external onlyOwner {
        if (token == address(0)) {
            // Withdraw native token (MNT)
            payable(owner()).transfer(amount);
        } else {
            // Withdraw ERC20 token
            IERC20(token).transfer(owner(), amount);
        }
    }

    // ============================================
    // VIEW FUNCTIONS
    // ============================================

    /**
     * @notice Check if address can claim from faucet
     * @param account Address to check
     * @return canClaim True if can claim, false otherwise
     * @return timeUntilNextClaim Seconds until next claim (0 if can claim now)
     */
    function canClaimFaucet(address account)
        external
        view
        returns (bool canClaim, uint256 timeUntilNextClaim)
    {
        uint256 nextClaimTime = lastFaucetClaim[account] + faucetCooldown;

        if (block.timestamp >= nextClaimTime) {
            return (true, 0);
        } else {
            return (false, nextClaimTime - block.timestamp);
        }
    }

    /**
     * @notice Get token info (for UI display)
     * @return tokenName Token name
     * @return tokenSymbol Token symbol
     * @return tokenDecimals Token decimals
     * @return supply Total supply
     * @return controlledETH Total controlled ETH
     * @return rate Exchange rate
     */
    function getTokenInfo()
        external
        view
        returns (
            string memory tokenName,
            string memory tokenSymbol,
            uint8 tokenDecimals,
            uint256 supply,
            uint256 controlledETH,
            uint256 rate
        )
    {
        supply = totalSupply();
        tokenName = name();
        tokenSymbol = symbol();
        tokenDecimals = decimals();
        controlledETH = _totalControlledETH;
        rate = supply == 0 ? 1e18 : (_totalControlledETH * 1e18) / supply;
    }

    // ============================================
    // RECEIVE FUNCTION
    // ============================================

    /**
     * @notice Receive function to accept MNT
     */
    receive() external payable {}
}
