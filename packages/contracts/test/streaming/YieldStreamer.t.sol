// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../../src/streaming/YieldStreamer.sol";
import "../../src/interfaces/IMETHToken.sol";

/**
 * @title YieldStreamerTest
 * @notice Comprehensive unit tests for YieldStreamer contract
 */
contract YieldStreamerTest is Test {
    YieldStreamer streamer;
    MockMETH mETH;

    address constant SENDER = address(0x1);
    address constant RECIPIENT = address(0x2);
    address constant THIRD_PARTY = address(0x3);

    /// ===== Setup =====

    function setUp() public {
        mETH = new MockMETH();
        streamer = new YieldStreamer(address(mETH));

        // Setup initial balances
        mETH.mint(SENDER, 1000 ether);
        vm.prank(SENDER);
        mETH.approve(address(streamer), type(uint256).max);
    }

    /// ===== createStream Tests =====

    function test_CreateStream_Success() public {
        uint256 rate = 1 ether;
        uint256 duration = 10 seconds;
        uint256 amount = rate * duration;

        vm.prank(SENDER);
        uint256 streamId = streamer.createStream(RECIPIENT, rate, duration);

        assertEq(streamId, 1, "First stream ID should be 1");

        IYieldStreamer.Stream memory stream = streamer.getStream(streamId);
        assertEq(stream.sender, SENDER);
        assertEq(stream.recipient, RECIPIENT);
        assertEq(stream.ratePerSecond, rate);
        assertEq(stream.balance, amount);
        assertTrue(stream.active);
    }

    function test_CreateStream_InvalidRecipient() public {
        vm.prank(SENDER);
        vm.expectRevert();
        streamer.createStream(address(0), 1 ether, 10 seconds);
    }

    function test_CreateStream_InvalidRate() public {
        vm.prank(SENDER);
        vm.expectRevert();
        streamer.createStream(RECIPIENT, 0, 10 seconds);
    }

    function test_CreateStream_InsufficientBalance() public {
        vm.prank(THIRD_PARTY);
        vm.expectRevert();
        streamer.createStream(RECIPIENT, 1 ether, 10 seconds);
    }

    function test_CreateStream_TransfersBalance() public {
        uint256 rate = 1 ether;
        uint256 duration = 10 seconds;
        uint256 amount = rate * duration;

        uint256 balanceBefore = mETH.balanceOf(SENDER);

        vm.prank(SENDER);
        streamer.createStream(RECIPIENT, rate, duration);

        assertEq(mETH.balanceOf(SENDER), balanceBefore - amount);
        assertEq(mETH.balanceOf(address(streamer)), amount);
    }

    function test_CreateStream_TracksUserStreams() public {
        vm.prank(SENDER);
        uint256 streamId = streamer.createStream(RECIPIENT, 1 ether, 10 seconds);

        uint256[] memory streams = streamer.getUserStreams(RECIPIENT);
        assertEq(streams.length, 1);
        assertEq(streams[0], streamId);
    }

    function test_CreateStream_MultipleStreams() public {
        vm.prank(SENDER);
        uint256 id1 = streamer.createStream(RECIPIENT, 1 ether, 10 seconds);

        vm.prank(SENDER);
        uint256 id2 = streamer.createStream(RECIPIENT, 1 ether, 10 seconds);

        assertEq(id2, id1 + 1);
    }

    function test_CreateStream_EmitsEvent() public {
        vm.prank(SENDER);
        vm.expectEmit(true, true, true, false);
        emit IYieldStreamer.StreamCreated(1, SENDER, RECIPIENT);

        streamer.createStream(RECIPIENT, 1 ether, 10 seconds);
    }

    /// ===== claimStream Tests =====

    function test_ClaimStream_Success() public {
        vm.prank(SENDER);
        uint256 streamId = streamer.createStream(RECIPIENT, 1 ether, 10 seconds);

        vm.warp(block.timestamp + 5 seconds);

        uint256 balanceBefore = mETH.balanceOf(RECIPIENT);
        vm.prank(RECIPIENT);
        uint256 claimed = streamer.claimStream(streamId);

        assertEq(claimed, 5 ether);
        assertEq(mETH.balanceOf(RECIPIENT), balanceBefore + 5 ether);
    }

    function test_ClaimStream_OnlyRecipient() public {
        vm.prank(SENDER);
        uint256 streamId = streamer.createStream(RECIPIENT, 1 ether, 10 seconds);

        vm.warp(block.timestamp + 5 seconds);
        vm.prank(THIRD_PARTY);
        vm.expectRevert();
        streamer.claimStream(streamId);
    }

    function test_ClaimStream_PartialClaim() public {
        vm.prank(SENDER);
        uint256 streamId = streamer.createStream(RECIPIENT, 1 ether, 10 seconds);

        vm.warp(block.timestamp + 3 seconds);
        vm.prank(RECIPIENT);
        streamer.claimStream(streamId);

        vm.warp(block.timestamp + 4 seconds);
        vm.prank(RECIPIENT);
        uint256 claimed = streamer.claimStream(streamId);

        assertEq(claimed, 4 ether);
    }

    function test_ClaimStream_FullClaim() public {
        vm.prank(SENDER);
        uint256 streamId = streamer.createStream(RECIPIENT, 1 ether, 10 seconds);

        vm.warp(block.timestamp + 10 seconds);
        vm.prank(RECIPIENT);
        uint256 claimed = streamer.claimStream(streamId);

        assertEq(claimed, 10 ether);

        IYieldStreamer.Stream memory stream = streamer.getStream(streamId);
        assertFalse(stream.active);
    }

    function test_ClaimStream_InactiveStream() public {
        vm.prank(SENDER);
        uint256 streamId = streamer.createStream(RECIPIENT, 1 ether, 10 seconds);

        vm.warp(block.timestamp + 11 seconds);
        vm.prank(RECIPIENT);
        streamer.claimStream(streamId);

        // Try to claim again
        vm.prank(RECIPIENT);
        vm.expectRevert();
        streamer.claimStream(streamId);
    }

    function test_ClaimStream_EmitsEvent() public {
        vm.prank(SENDER);
        uint256 streamId = streamer.createStream(RECIPIENT, 1 ether, 10 seconds);

        vm.warp(block.timestamp + 5 seconds);
        vm.prank(RECIPIENT);
        vm.expectEmit(true, false, false, true);
        emit IYieldStreamer.StreamClaimed(streamId, 5 ether);

        streamer.claimStream(streamId);
    }

    /// ===== getStreamableAmount Tests =====

    function test_GetStreamableAmount_Initially() public {
        vm.prank(SENDER);
        uint256 streamId = streamer.createStream(RECIPIENT, 1 ether, 10 seconds);

        uint256 amount = streamer.getStreamableAmount(streamId);
        assertEq(amount, 0);
    }

    function test_GetStreamableAmount_PartialElapsed() public {
        vm.prank(SENDER);
        uint256 streamId = streamer.createStream(RECIPIENT, 1 ether, 10 seconds);

        vm.warp(block.timestamp + 5 seconds);
        uint256 amount = streamer.getStreamableAmount(streamId);
        assertEq(amount, 5 ether);
    }

    function test_GetStreamableAmount_MoreThanBalance() public {
        vm.prank(SENDER);
        uint256 streamId = streamer.createStream(RECIPIENT, 1 ether, 10 seconds);

        vm.warp(block.timestamp + 20 seconds);
        uint256 amount = streamer.getStreamableAmount(streamId);
        assertEq(amount, 10 ether); // Capped at balance
    }

    /// ===== cancelStream Tests =====

    function test_CancelStream_Success() public {
        vm.prank(SENDER);
        uint256 streamId = streamer.createStream(RECIPIENT, 1 ether, 10 seconds);

        uint256 balanceBefore = mETH.balanceOf(SENDER);
        vm.prank(SENDER);
        streamer.cancelStream(streamId);

        // Should refund full amount
        assertEq(mETH.balanceOf(SENDER), balanceBefore + 10 ether);

        IYieldStreamer.Stream memory stream = streamer.getStream(streamId);
        assertFalse(stream.active);
    }

    function test_CancelStream_OnlySender() public {
        vm.prank(SENDER);
        uint256 streamId = streamer.createStream(RECIPIENT, 1 ether, 10 seconds);

        vm.prank(RECIPIENT);
        vm.expectRevert();
        streamer.cancelStream(streamId);
    }

    function test_CancelStream_RefundsRemaining() public {
        vm.prank(SENDER);
        uint256 streamId = streamer.createStream(RECIPIENT, 1 ether, 10 seconds);

        vm.warp(block.timestamp + 3 seconds);
        vm.prank(RECIPIENT);
        streamer.claimStream(streamId);

        uint256 balanceBefore = mETH.balanceOf(SENDER);
        vm.prank(SENDER);
        streamer.cancelStream(streamId);

        assertEq(mETH.balanceOf(SENDER), balanceBefore + 7 ether);
    }

    function test_CancelStream_EmitsEvent() public {
        vm.prank(SENDER);
        uint256 streamId = streamer.createStream(RECIPIENT, 1 ether, 10 seconds);

        vm.prank(SENDER);
        vm.expectEmit(true, false, false, false);
        emit IYieldStreamer.StreamCancelled(streamId);

        streamer.cancelStream(streamId);
    }

    /// ===== Invariant Tests =====

    function test_Invariant_StreamBalanceNonNegative() public {
        vm.prank(SENDER);
        uint256 streamId = streamer.createStream(RECIPIENT, 1 ether, 10 seconds);

        IYieldStreamer.Stream memory stream = streamer.getStream(streamId);
        assertGe(stream.balance, 0);

        vm.warp(block.timestamp + 15 seconds);
        vm.prank(RECIPIENT);
        streamer.claimStream(streamId);

        stream = streamer.getStream(streamId);
        assertGe(stream.balance, 0);
    }

    function test_Invariant_ClaimableAmountLeBalance() public {
        vm.prank(SENDER);
        uint256 streamId = streamer.createStream(RECIPIENT, 1 ether, 10 seconds);

        for (uint256 i = 0; i < 15; i++) {
            vm.warp(block.timestamp + 1 seconds);
            uint256 claimable = streamer.getStreamableAmount(streamId);
            IYieldStreamer.Stream memory stream = streamer.getStream(streamId);
            assertLe(claimable, stream.balance);
        }
    }
}

/// ===== Mock Contracts =====

contract MockMETH {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    function totalSupply() external view returns (uint256) {
        return 1000 ether;
    }

    function totalControlledETH() external view returns (uint256) {
        return 1100 ether;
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
}
