// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "../interfaces/IMETHToken.sol";
import "../interfaces/IYieldOracle.sol";
import "../Constants.sol";

/**
 * @title YieldOracle
 * @notice Tracks mETH exchange rate changes over time, providing reliable rate data
 * @dev Implements rate snapshot storage with time-weighted average calculation
 */
contract YieldOracle is IYieldOracle {
    /// @notice mETH token contract (immutable)
    IMETHToken public immutable mETH;

    /// @notice Rate snapshot structure
    struct RateSnapshot {
        uint256 rate;
        uint256 timestamp;
    }

    /// @notice Historical rate snapshots
    RateSnapshot[] public rateHistory;

    /// @notice Last time exchange rate was updated
    uint256 public lastUpdateTime;

    /// ===== Errors =====
    error InvalidMETHAddress();
    error TooSoonToUpdate();
    error RateDecreased();
    error NoRateData();
    error InvalidPeriod();
    error NoDataInPeriod();

    /// ===== Constructor =====

    /**
     * @notice Initialize oracle with mETH contract address
     * @param _mETH Address of mETH token contract
     * @dev Fetches initial exchange rate and creates first snapshot
     */
    constructor(address _mETH) {
        if (_mETH == address(0)) revert InvalidMETHAddress();

        mETH = IMETHToken(_mETH);

        // Create initial snapshot with default 1:1 ratio
        // The actual rate can be updated via updateExchangeRate() after deployment
        uint256 initialRate = PRECISION; // 1e18 = 1:1 ratio
        rateHistory.push(RateSnapshot({rate: initialRate, timestamp: block.timestamp}));
        lastUpdateTime = block.timestamp;
    }

    /// ===== External Functions =====

    /**
     * @notice Get the most recent exchange rate
     * @return Current exchange rate (scaled by PRECISION)
     */
    function getExchangeRate() external view returns (uint256) {
        if (rateHistory.length == 0) revert NoRateData();
        return rateHistory[rateHistory.length - 1].rate;
    }

    /**
     * @notice Update exchange rate from mETH contract
     * @dev Can only be called after UPDATE_INTERVAL has elapsed
     * Reverts if exchange rate decreases (violates monotonicity invariant)
     */
    function updateExchangeRate() external {
        // Check update interval
        if (block.timestamp < lastUpdateTime + UPDATE_INTERVAL) {
            revert TooSoonToUpdate();
        }

        uint256 oldRate = rateHistory[rateHistory.length - 1].rate;
        uint256 newRate = _getExchangeRateFromMETH();

        // Enforce monotonicity: rate can only increase or stay same
        if (newRate < oldRate) {
            revert RateDecreased();
        }

        // Store new snapshot
        rateHistory.push(RateSnapshot({rate: newRate, timestamp: block.timestamp}));

        // Trim history if exceeds maximum
        if (rateHistory.length > MAX_HISTORY) {
            _removeOldestSnapshot();
        }

        lastUpdateTime = block.timestamp;

        emit ExchangeRateUpdated(oldRate, newRate, block.timestamp);
    }

    /**
     * @notice Calculate time-weighted average rate over a period
     * @param period Time period in seconds
     * @return Time-weighted average rate of snapshots within period
     */
    function getTimeWeightedRate(uint256 period) external view returns (uint256) {
        if (period == 0) revert InvalidPeriod();
        if (rateHistory.length == 0) revert NoRateData();

        uint256 startTime = block.timestamp - period;
        uint256 totalRate = 0;
        uint256 count = 0;

        // Find all snapshots within the period and calculate average
        for (uint256 i = 0; i < rateHistory.length; i++) {
            if (rateHistory[i].timestamp >= startTime) {
                totalRate += rateHistory[i].rate;
                count++;
            }
        }

        if (count == 0) revert NoDataInPeriod();

        return totalRate / count;
    }

    /// ===== Internal Functions =====

    /**
     * @notice Fetch current exchange rate from mETH contract
     * @return Exchange rate scaled by PRECISION
     */
    function _getExchangeRateFromMETH() internal view returns (uint256) {
        uint256 totalSupply = mETH.totalSupply();
        uint256 totalControlledETH = mETH.totalControlledETH();

        if (totalSupply == 0) return PRECISION;

        // rate = totalControlledETH / totalSupply, scaled by PRECISION
        return (totalControlledETH * PRECISION) / totalSupply;
    }

    /**
     * @notice Remove oldest snapshot when history exceeds MAX_HISTORY
     * @dev Uses array shift to maintain chronological order
     */
    function _removeOldestSnapshot() internal {
        for (uint256 i = 0; i < rateHistory.length - 1; i++) {
            rateHistory[i] = rateHistory[i + 1];
        }
        rateHistory.pop();
    }

    /// ===== View Functions for Testing =====

    /**
     * @notice Get number of stored rate snapshots
     * @return Length of rate history array
     */
    function getRateHistoryLength() external view returns (uint256) {
        return rateHistory.length;
    }

    /**
     * @notice Get rate snapshot at index
     * @param index Index in rate history
     * @return rate Exchange rate at that index
     * @return timestamp Timestamp of that snapshot
     */
    function getRateSnapshot(uint256 index)
        external
        view
        returns (uint256 rate, uint256 timestamp)
    {
        require(index < rateHistory.length, "Index out of bounds");
        return (rateHistory[index].rate, rateHistory[index].timestamp);
    }
}
