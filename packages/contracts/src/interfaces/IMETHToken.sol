// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IMETHToken
 * @notice Interface for Mantle's mETH (liquid staking token)
 * @dev Exchange rate based token: rate = totalControlledETH / totalSupply
 */
interface IMETHToken {
    /**
     * @notice Get total supply of mETH tokens
     * @return Total number of mETH tokens in circulation
     */
    function totalSupply() external view returns (uint256);

    /**
     * @notice Get total ETH controlled by the protocol
     * @return Total ETH amount (staked + rewards + buffer)
     */
    function totalControlledETH() external view returns (uint256);

    /**
     * @notice Get mETH balance of an account
     * @param account Address to query
     * @return Balance of mETH tokens
     */
    function balanceOf(address account) external view returns (uint256);

    /**
     * @notice Transfer mETH tokens
     * @param to Recipient address
     * @param amount Amount to transfer
     * @return True if successful
     */
    function transfer(address to, uint256 amount) external returns (bool);

    /**
     * @notice Transfer mETH tokens from another account
     * @param from Sender address
     * @param to Recipient address
     * @param amount Amount to transfer
     * @return True if successful
     */
    function transferFrom(
        address from,
        address to,
        uint256 amount
    ) external returns (bool);

    /**
     * @notice Approve spender to transfer tokens
     * @param spender Address to approve
     * @param amount Amount to approve
     * @return True if successful
     */
    function approve(address spender, uint256 amount) external returns (bool);

    /**
     * @notice Get current allowance
     * @param owner Token owner
     * @param spender Approved spender
     * @return Current allowance
     */
    function allowance(
        address owner,
        address spender
    ) external view returns (uint256);
}
