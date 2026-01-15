// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../../src/oracle/YieldOracle.sol";
import "../../src/interfaces/IMETHToken.sol";
import "../../src/Constants.sol";

/**
 * @title YieldOracleTest
 * @notice Comprehensive unit tests for YieldOracle contract
 * @dev Tests all functions, edge cases, and invariants from specification
 */
contract YieldOracleTest is Test {
    YieldOracle oracle;
    MockMETH mETH;

    address constant USER = address(0x1);
    address constant ATTACKER = address(0x2);

    /// ===== Setup =====

    function setUp() public {
        // Deploy mock mETH
        mETH = new MockMETH();

        // Deploy oracle
        oracle = new YieldOracle(address(mETH));

        // Verify initial state
        assertEq(oracle.getRateHistoryLength(), 1, "Initial history length should be 1");
        assertEq(oracle.lastUpdateTime(), block.timestamp, "Initial update time should be block.timestamp");
    }

    /// ===== Constructor Tests =====

    function test_Constructor_InvalidMETHAddress() public {
        vm.expectRevert();
        new YieldOracle(address(0));
    }

    function test_Constructor_InitialSnapshot() public {
        uint256 initialRate = mETH.totalControlledETH() * PRECISION / mETH.totalSupply();
        uint256 storedRate = oracle.getExchangeRate();
        assertEq(storedRate, initialRate, "Initial rate should match mETH");
    }

    /// ===== getExchangeRate Tests =====

    function test_GetExchangeRate_ReturnsLatestSnapshot() public {
        uint256 rate = oracle.getExchangeRate();
        assertGt(rate, 0, "Rate should be positive");
    }

    function test_GetExchangeRate_ViewFunction() public view {
        oracle.getExchangeRate();
        // If this compiles and runs, view function is read-only
    }

    /// ===== updateExchangeRate Tests =====

    function test_UpdateExchangeRate_TooSoonFails() public {
        vm.expectRevert();
        oracle.updateExchangeRate();
    }

    function test_UpdateExchangeRate_SucceedsAfterInterval() public {
        // Move time forward by UPDATE_INTERVAL
        vm.warp(block.timestamp + UPDATE_INTERVAL);

        uint256 oldRate = oracle.getExchangeRate();
        oracle.updateExchangeRate();
        uint256 newRate = oracle.getExchangeRate();

        // Rate should remain same (mETH not yielded)
        assertEq(newRate, oldRate, "Rate should not change if no yield");
        assertEq(oracle.lastUpdateTime(), block.timestamp, "lastUpdateTime should update");
    }

    function test_UpdateExchangeRate_RateIncreaseAccepted() public {
        uint256 oldRate = oracle.getExchangeRate();

        // Increase mETH yield
        vm.warp(block.timestamp + UPDATE_INTERVAL);
        mETH.increaseYield(1 ether);

        oracle.updateExchangeRate();
        uint256 newRate = oracle.getExchangeRate();

        assertGt(newRate, oldRate, "Rate should increase with yield");
    }

    function test_UpdateExchangeRate_RateDecreaseReverts() public {
        vm.warp(block.timestamp + UPDATE_INTERVAL);
        mETH.decreaseYield(1 ether);

        vm.expectRevert();
        oracle.updateExchangeRate();
    }

    function test_UpdateExchangeRate_HistoryGrows() public {
        assertEq(oracle.getRateHistoryLength(), 1);

        vm.warp(block.timestamp + UPDATE_INTERVAL);
        oracle.updateExchangeRate();

        assertEq(oracle.getRateHistoryLength(), 2);
    }

    function test_UpdateExchangeRate_HistoryTrimmedAtMax() public {
        // Add MAX_HISTORY snapshots
        for (uint256 i = 0; i < MAX_HISTORY; i++) {
            vm.warp(block.timestamp + UPDATE_INTERVAL + 1);
            oracle.updateExchangeRate();
        }

        assertEq(oracle.getRateHistoryLength(), MAX_HISTORY);

        // Add one more - should trim oldest
        vm.warp(block.timestamp + UPDATE_INTERVAL + 1);
        oracle.updateExchangeRate();

        assertEq(oracle.getRateHistoryLength(), MAX_HISTORY);
    }

    function test_UpdateExchangeRate_EmitsEvent() public {
        uint256 oldRate = oracle.getExchangeRate();
        vm.warp(block.timestamp + UPDATE_INTERVAL);

        vm.expectEmit(true, true, true, true);
        emit IYieldOracle.ExchangeRateUpdated(oldRate, oldRate, block.timestamp);

        oracle.updateExchangeRate();
    }

    /// ===== getTimeWeightedRate Tests =====

    function test_GetTimeWeightedRate_InvalidPeriodZeroReverts() public {
        vm.expectRevert();
        oracle.getTimeWeightedRate(0);
    }

    function test_GetTimeWeightedRate_SingleSnapshot() public {
        uint256 rate = oracle.getExchangeRate();
        // Skip far enough ahead that period matches current timestamp
        vm.warp(block.timestamp + 1 hours);
        uint256 twap = oracle.getTimeWeightedRate(1 hours);

        assertEq(twap, rate, "TWAP with single snapshot should equal rate");
    }

    function test_GetTimeWeightedRate_NoDataInPeriodReverts() public {
        // Create old snapshot
        vm.warp(block.timestamp + UPDATE_INTERVAL);
        oracle.updateExchangeRate();

        // Move way forward and try to get TWAP for recent period only
        vm.warp(block.timestamp + 10 * UPDATE_INTERVAL);

        vm.expectRevert();
        oracle.getTimeWeightedRate(1 seconds);
    }

    /// ===== Invariant Tests =====

    function test_Invariant_RateMonotonicity() public {
        // Build history
        for (uint256 i = 0; i < 5; i++) {
            vm.warp(block.timestamp + UPDATE_INTERVAL);
            mETH.increaseYield(0.1 ether * (i + 1));
            oracle.updateExchangeRate();
        }

        // Verify monotonicity
        for (uint256 i = 0; i < oracle.getRateHistoryLength() - 1; i++) {
            (uint256 rate1,) = oracle.getRateSnapshot(i);
            (uint256 rate2,) = oracle.getRateSnapshot(i + 1);
            assertLe(rate1, rate2, "Rates should be monotonic");
        }
    }

    function test_Invariant_HistorySizeLimit() public {
        // Try to add many snapshots
        for (uint256 i = 0; i < MAX_HISTORY + 50; i++) {
            vm.warp(block.timestamp + UPDATE_INTERVAL);
            oracle.updateExchangeRate();
            assertLe(oracle.getRateHistoryLength(), MAX_HISTORY);
        }
    }

    function test_Invariant_TimestampOrdering() public {
        for (uint256 i = 0; i < 10; i++) {
            vm.warp(block.timestamp + UPDATE_INTERVAL);
            oracle.updateExchangeRate();
        }

        for (uint256 i = 0; i < oracle.getRateHistoryLength() - 1; i++) {
            (, uint256 time1) = oracle.getRateSnapshot(i);
            (, uint256 time2) = oracle.getRateSnapshot(i + 1);
            assertLt(time1, time2, "Timestamps should be ordered");
        }
    }
}

/// ===== Mock Contracts =====

contract MockMETH {
    uint256 public totalSupply_ = 100 ether;
    uint256 public totalControlledETH_ = 110 ether; // ~1.1 exchange rate

    mapping(address => uint256) public balanceOf;

    constructor() {
        balanceOf[address(this)] = totalSupply_;
    }

    function totalSupply() external view returns (uint256) {
        return totalSupply_;
    }

    function totalControlledETH() external view returns (uint256) {
        return totalControlledETH_;
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        return true;
    }

    function approve(address, uint256) external returns (bool) {
        return true;
    }

    function allowance(address, address) external pure returns (uint256) {
        return type(uint256).max;
    }

    function increaseYield(uint256 amount) external {
        totalControlledETH_ += amount;
    }

    function decreaseYield(uint256 amount) external {
        require(totalControlledETH_ >= amount, "Insufficient ETH");
        totalControlledETH_ -= amount;
    }
}
