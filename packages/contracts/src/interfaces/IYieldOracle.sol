// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IYieldOracle
 * @notice Interface for tracking mETH exchange rate changes
 */
interface IYieldOracle {
    /**
     * @notice Emitted when exchange rate is updated
     * @param oldRate Previous exchange rate
     * @param newRate New exchange rate
     * @param timestamp Update timestamp
     */
    event ExchangeRateUpdated(
        uint256 oldRate,
        uint256 newRate,
        uint256 timestamp
    );

    /**
     * @notice Get the most recent exchange rate
     * @return Current exchange rate (scaled by 1e18)
     */
    function getExchangeRate() external view returns (uint256);

    /**
     * @notice Update exchange rate from mETH contract
     * @dev Can only be called after UPDATE_INTERVAL has elapsed
     */
    function updateExchangeRate() external;

    /**
     * @notice Get time-weighted average rate over a period
     * @param period Time period in seconds
     * @return Time-weighted average rate
     */
    function getTimeWeightedRate(uint256 period) external view returns (uint256);
}
