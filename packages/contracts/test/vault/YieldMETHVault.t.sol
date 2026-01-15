// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../../src/vault/YieldMETHVault.sol";
import "../../src/oracle/YieldOracle.sol";
import "../../src/streaming/YieldStreamer.sol";
import "../../src/Constants.sol";

/**
 * @title YieldMETHVaultTest
 * @notice Comprehensive unit tests for YieldMETHVault contract
 */
contract YieldMETHVaultTest is Test {
    YieldMETHVault vault;
    YieldOracle oracle;
    YieldStreamer streamer;
    MockMETH mETH;

    address constant USER1 = address(0x1);
    address constant USER2 = address(0x2);
    address constant USER3 = address(0x3);

    event Deposit(
        address indexed caller,
        address indexed owner,
        uint256 assets,
        uint256 shares
    );

    /// ===== Setup =====

    function setUp() public {
        // Deploy contracts
        mETH = new MockMETH();
        oracle = new YieldOracle(address(mETH));
        streamer = new YieldStreamer(address(mETH));
        vault = new YieldMETHVault(address(mETH), address(oracle), address(streamer));

        // Setup balances
        mETH.mint(USER1, 1000 ether);
        mETH.mint(USER2, 1000 ether);
        mETH.mint(USER3, 1000 ether);

        // Approve vault
        vm.prank(USER1);
        mETH.approve(address(vault), type(uint256).max);
        vm.prank(USER2);
        mETH.approve(address(vault), type(uint256).max);
        vm.prank(USER3);
        mETH.approve(address(vault), type(uint256).max);
    }

    /// ===== Deposit Tests =====

    function test_Deposit_Success() public {
        uint256 amount = 10 ether;
        vm.prank(USER1);
        uint256 shares = vault.deposit(amount, USER1);

        assertEq(vault.balanceOf(USER1), shares);
        assertEq(vault.totalAssets(), amount);
        assertEq(mETH.balanceOf(address(vault)), amount);
    }

    function test_Deposit_FirstDeposit() public {
        uint256 amount = 10 ether;
        vm.prank(USER1);
        uint256 shares = vault.deposit(amount, USER1);

        // First deposit: 1:1 ratio
        assertEq(shares, amount);
    }

    function test_Deposit_SubsequentDeposits() public {
        uint256 amount1 = 10 ether;
        vm.prank(USER1);
        vault.deposit(amount1, USER1);

        // Simulate yield (increase exchange rate)
        vm.warp(block.timestamp + 8 hours + 1);
        mETH.increaseYield(1 ether);
        oracle.updateExchangeRate();

        uint256 amount2 = 10 ether;
        vm.prank(USER2);
        uint256 shares2 = vault.deposit(amount2, USER2);

        // Second deposit with yield: vault has more assets, so shares <= amount
        assertLe(shares2, amount2);
    }

    function test_Deposit_MinimumAmount() public {
        uint256 amount = MIN_DEPOSIT;
        vm.prank(USER1);
        uint256 shares = vault.deposit(amount, USER1);

        assertGt(shares, 0);
    }

    function test_Deposit_BelowMinimumReverts() public {
        uint256 amount = MIN_DEPOSIT - 1;
        vm.prank(USER1);
        vm.expectRevert();
        vault.deposit(amount, USER1);
    }

    function test_Deposit_DifferentReceiver() public {
        uint256 amount = 10 ether;
        vm.prank(USER1);
        uint256 shares = vault.deposit(amount, USER2);

        assertEq(vault.balanceOf(USER1), 0);
        assertEq(vault.balanceOf(USER2), shares);
    }

    function test_Deposit_FlashLoanProtection() public {
        uint256 amount = 10 ether;

        vm.prank(USER1);
        vault.deposit(amount, USER1);

        // Try to withdraw in same block - should fail
        vm.prank(USER1);
        vm.expectRevert();
        vault.withdraw(amount / 2, USER1, USER1);
    }

    function test_Deposit_AllowanceValidation() public {
        vm.prank(USER1);
        mETH.approve(address(vault), 1 ether);

        vm.prank(USER1);
        vm.expectRevert();
        vault.deposit(10 ether, USER1);
    }

    function test_Deposit_EmitsEvent() public {
        uint256 amount = 10 ether;
        vm.prank(USER1);
        vm.expectEmit(true, true, false, true);
        emit Deposit(USER1, USER1, amount, amount);

        vault.deposit(amount, USER1);
    }

    /// ===== Withdraw Tests =====

    function test_Withdraw_Success() public {
        uint256 depositAmount = 10 ether;
        vm.prank(USER1);
        uint256 shares = vault.deposit(depositAmount, USER1);

        vm.roll(block.number + 1);

        uint256 withdrawAmount = 5 ether;
        vm.prank(USER1);
        uint256 burnedShares = vault.withdraw(withdrawAmount, USER1, USER1);

        assertEq(vault.balanceOf(USER1), shares - burnedShares);
        assertEq(mETH.balanceOf(USER1), 1000 ether - depositAmount + withdrawAmount);
    }

    function test_Withdraw_PartialWithdraw() public {
        vm.prank(USER1);
        vault.deposit(10 ether, USER1);

        vm.roll(block.number + 1);

        vm.prank(USER1);
        vault.withdraw(5 ether, USER1, USER1);

        assertEq(vault.totalAssets(), 5 ether);
    }

    function test_Withdraw_FullWithdraw() public {
        vm.prank(USER1);
        vault.deposit(10 ether, USER1);

        vm.roll(block.number + 1);

        vm.prank(USER1);
        vault.withdraw(10 ether, USER1, USER1);

        assertEq(vault.balanceOf(USER1), 0);
        assertEq(vault.totalAssets(), 0);
    }

    function test_Withdraw_ExceedsBalance() public {
        vm.prank(USER1);
        vault.deposit(10 ether, USER1);

        vm.roll(block.number + 1);

        vm.prank(USER1);
        vm.expectRevert();
        vault.withdraw(15 ether, USER1, USER1);
    }

    function test_Withdraw_SameBlockFails() public {
        vm.prank(USER1);
        vault.deposit(10 ether, USER1);

        vm.prank(USER1);
        vm.expectRevert();
        vault.withdraw(5 ether, USER1, USER1);
    }

    function test_Withdraw_DifferentReceiver() public {
        vm.prank(USER1);
        vault.deposit(10 ether, USER1);

        vm.roll(block.number + 1);

        uint256 balanceBefore = mETH.balanceOf(USER2);
        vm.prank(USER1);
        vault.withdraw(5 ether, USER2, USER1);

        assertEq(mETH.balanceOf(USER2), balanceBefore + 5 ether);
    }

    function test_Withdraw_WithAllowance() public {
        vm.prank(USER1);
        vault.deposit(10 ether, USER1);

        vm.roll(block.number + 1);

        // USER2 approves USER3 to withdraw on their behalf
        vm.prank(USER1);
        vault.approve(USER3, 10 ether);

        vm.prank(USER3);
        vault.withdraw(5 ether, USER3, USER1);

        assertEq(mETH.balanceOf(USER3), 1000 ether + 5 ether);
    }

    /// ===== Yield Accrual Tests =====

    function test_YieldAccrual_WithRateIncrease() public {
        vm.prank(USER1);
        vault.deposit(10 ether, USER1);

        uint256 assetsBefore = vault.totalAssets();

        // Increase mETH yield
        vm.warp(block.timestamp + 8 hours + 1);
        mETH.increaseYield(2 ether); // Increase rate from 1.1 to 1.2
        oracle.updateExchangeRate();

        // Check vault assets increased (should still be 10, but accrued yield tracked internally)
        uint256 assetsAfter = vault.totalAssets();
        assertEq(assetsAfter, assetsBefore);
    }

    function test_GetAccruedYield_CalculatedCorrectly() public {
        vm.prank(USER1);
        vault.deposit(10 ether, USER1);

        // Simulate yield
        vm.warp(block.timestamp + 8 hours + 1);
        mETH.increaseYield(1 ether);
        oracle.updateExchangeRate();

        // Deposit another user to trigger yield accounting update
        vm.prank(USER2);
        vault.deposit(5 ether, USER2);

        // Now check USER1's yield
        uint256 yield = vault.getAccruedYield(USER1);
        assertGt(yield, 0);
    }

    /// ===== Claim Yield Tests =====

    function test_ClaimAccruedYield_Success() public {
        vm.prank(USER1);
        vault.deposit(10 ether, USER1);

        // Simulate yield
        vm.warp(block.timestamp + 8 hours + 1);
        mETH.increaseYield(1 ether);
        oracle.updateExchangeRate();

        uint256 balanceBefore = mETH.balanceOf(USER1);
        vm.prank(USER1);
        uint256 claimed = vault.claimAccruedYield();

        assertEq(mETH.balanceOf(USER1), balanceBefore + claimed);
    }

    function test_ClaimAccruedYield_NoYieldReverts() public {
        vm.prank(USER1);
        vault.deposit(10 ether, USER1);

        vm.prank(USER1);
        vm.expectRevert();
        vault.claimAccruedYield();
    }

    function test_ClaimAccruedYield_UpdatesDebt() public {
        vm.prank(USER1);
        vault.deposit(10 ether, USER1);

        vm.warp(block.timestamp + 8 hours + 1);
        mETH.increaseYield(1 ether);
        oracle.updateExchangeRate();

        vm.prank(USER1);
        vault.claimAccruedYield();

        // Second claim should fail
        vm.prank(USER1);
        vm.expectRevert();
        vault.claimAccruedYield();
    }

    /// ===== Multi-User Tests =====

    function test_MultiUser_IndependentYield() public {
        vm.prank(USER1);
        vault.deposit(10 ether, USER1);

        vm.prank(USER2);
        vault.deposit(10 ether, USER2);

        // Increase yield
        vm.warp(block.timestamp + 8 hours + 1);
        mETH.increaseYield(2 ether);
        oracle.updateExchangeRate();

        uint256 yield1 = vault.getAccruedYield(USER1);
        uint256 yield2 = vault.getAccruedYield(USER2);

        // Equal deposits should have equal yields
        assertEq(yield1, yield2);
    }

    function test_MultiUser_DifferentDepositTimes() public {
        vm.prank(USER1);
        vault.deposit(10 ether, USER1);

        // Add yield and update
        vm.warp(block.timestamp + 8 hours + 1);
        mETH.increaseYield(1 ether);
        oracle.updateExchangeRate();

        uint256 yield1Before = vault.getAccruedYield(USER1);

        // USER2 deposits after yield
        vm.prank(USER2);
        vault.deposit(10 ether, USER2);

        // Add more yield
        vm.warp(block.timestamp + 8 hours + 1);
        mETH.increaseYield(1 ether);
        oracle.updateExchangeRate();

        uint256 yield1After = vault.getAccruedYield(USER1);
        uint256 yield2 = vault.getAccruedYield(USER2);

        // USER1 has more total yield
        assertGt(yield1After, yield2);
    }

    /// ===== Invariant Tests =====

    function test_Invariant_TotalAssetsGEUserBalances() public {
        vm.prank(USER1);
        vault.deposit(10 ether, USER1);

        vm.prank(USER2);
        vault.deposit(5 ether, USER2);

        uint256 totalShares = vault.balanceOf(USER1) + vault.balanceOf(USER2);
        uint256 totalValue = vault.totalAssets();

        assertGe(totalValue, (totalShares * totalValue) / vault.totalSupply());
    }

    function test_Invariant_ExchangeRateMonotonic() public {
        vm.prank(USER1);
        vault.deposit(10 ether, USER1);

        uint256 rate1 = vault.lastExchangeRate();

        vm.warp(block.timestamp + 8 hours + 1);
        mETH.increaseYield(1 ether);
        oracle.updateExchangeRate();

        vm.prank(USER1);
        vault.claimAccruedYield();

        uint256 rate2 = vault.lastExchangeRate();

        assertGe(rate2, rate1);
    }

    function test_Invariant_ShareProportionality() public {
        vm.prank(USER1);
        uint256 shares1 = vault.deposit(10 ether, USER1);

        vm.prank(USER2);
        uint256 shares2 = vault.deposit(10 ether, USER2);

        // Equal deposits should give equal shares
        assertEq(shares1, shares2);
    }
}

/// ===== Mock Contracts =====

contract MockMETH {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    uint256 public totalControlledETH_ = 110 ether;

    function totalSupply() external pure returns (uint256) {
        return 100 ether;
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
        if (allowance[from][msg.sender] != type(uint256).max) {
            allowance[from][msg.sender] -= amount;
        }
        return true;
    }

    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        return true;
    }

    function mint(address to, uint256 amount) external {
        balanceOf[to] += amount;
    }

    function increaseYield(uint256 amount) external {
        totalControlledETH_ += amount;
    }

    function decreaseYield(uint256 amount) external {
        totalControlledETH_ -= amount;
    }
}
