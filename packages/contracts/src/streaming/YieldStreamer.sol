// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "../interfaces/IMETHToken.sol";
import "../interfaces/IYieldStreamer.sol";

/**
 * @title YieldStreamer
 * @notice Manages continuous yield streams with real-time distribution
 * @dev Enables users to stream yield over time at specified rates
 */
contract YieldStreamer is IYieldStreamer {
    /// @notice mETH token contract (immutable)
    IMETHToken public immutable mETH;

    /// @notice Mapping of stream ID to stream data
    mapping(uint256 => Stream) public streams;

    /// @notice Mapping of recipient address to their stream IDs
    mapping(address => uint256[]) public userStreams;

    /// @notice Next stream ID to be assigned
    uint256 public nextStreamId = 1;

    /// @notice Error types
    error InvalidRecipient();
    error InvalidRate();
    error InsufficientBalance();
    error StreamNotActive();
    error NotRecipient();
    error NothingToClaim();
    error NotSender();

    /// ===== Constructor =====

    /**
     * @notice Initialize YieldStreamer with mETH token
     * @param _mETH Address of mETH token contract
     */
    constructor(address _mETH) {
        require(_mETH != address(0), "Invalid mETH address");
        mETH = IMETHToken(_mETH);
    }

    /// ===== External Functions =====

    /**
     * @notice Create a new yield stream
     * @param recipient Address to receive the stream
     * @param ratePerSecond Amount of mETH per second
     * @param duration Stream duration in seconds
     * @return streamId Unique identifier for the stream
     *
     * Preconditions:
     * - recipient != address(0)
     * - ratePerSecond > 0
     * - duration > 0
     * - msg.sender has mETH balance >= ratePerSecond × duration
     * - msg.sender has approved this contract
     *
     * Postconditions:
     * - nextStreamId increased by 1
     * - Stream created with all parameters set
     * - Stream marked as active
     * - mETH transferred from sender to this contract
     */
    function createStream(
        address recipient,
        uint256 ratePerSecond,
        uint256 duration
    ) external returns (uint256 streamId) {
        if (recipient == address(0)) revert InvalidRecipient();
        if (ratePerSecond == 0) revert InvalidRate();

        uint256 totalAmount = ratePerSecond * duration;
        require(totalAmount > 0, "Total amount is zero");

        // Check sender has sufficient balance and approval
        require(mETH.balanceOf(msg.sender) >= totalAmount, "Insufficient balance");

        // Transfer mETH from sender to this contract
        require(
            mETH.transferFrom(msg.sender, address(this), totalAmount),
            "Transfer failed"
        );

        streamId = nextStreamId;
        nextStreamId++;

        // Create stream
        streams[streamId] = Stream({
            sender: msg.sender,
            recipient: recipient,
            ratePerSecond: ratePerSecond,
            startTime: block.timestamp,
            lastClaimTime: block.timestamp,
            balance: totalAmount,
            active: true
        });

        // Track user streams
        userStreams[recipient].push(streamId);

        emit StreamCreated(streamId, msg.sender, recipient);
    }

    /**
     * @notice Claim accumulated stream balance
     * @param streamId Stream to claim from
     * @return amount Amount claimed
     *
     * Preconditions:
     * - msg.sender == streams[streamId].recipient
     * - streams[streamId].active == true
     * - getStreamableAmount(streamId) > 0
     *
     * Postconditions:
     * - streams[streamId].lastClaimTime updated to block.timestamp
     * - streams[streamId].balance decreased by amount
     * - recipient receives amount of mETH
     * - If balance == 0: streams[streamId].active = false
     */
    function claimStream(uint256 streamId) external returns (uint256 amount) {
        Stream storage stream = streams[streamId];

        if (!stream.active) revert StreamNotActive();
        if (msg.sender != stream.recipient) revert NotRecipient();

        // Calculate claimable amount
        amount = _getStreamableAmount(stream);
        if (amount == 0) revert NothingToClaim();

        // Update stream state
        stream.lastClaimTime = block.timestamp;
        stream.balance -= amount;

        // Deactivate if empty
        if (stream.balance == 0) {
            stream.active = false;
        }

        // Transfer mETH to recipient
        require(mETH.transfer(msg.sender, amount), "Transfer failed");

        emit StreamClaimed(streamId, amount);
    }

    /**
     * @notice Get claimable amount for a stream
     * @param streamId Stream to query
     * @return Claimable amount
     *
     * Calculation:
     * elapsed = block.timestamp - lastClaimTime
     * earned = elapsed × ratePerSecond
     * claimable = min(earned, balance)
     */
    function getStreamableAmount(uint256 streamId) external view returns (uint256) {
        return _getStreamableAmount(streams[streamId]);
    }

    /**
     * @notice Cancel stream and refund remaining balance
     * @param streamId Stream to cancel
     *
     * Preconditions:
     * - msg.sender == streams[streamId].sender
     * - streams[streamId].active == true
     *
     * Postconditions:
     * - streams[streamId].active = false
     * - Remaining balance transferred to sender
     * - streams[streamId].balance = 0
     */
    function cancelStream(uint256 streamId) external {
        Stream storage stream = streams[streamId];

        if (msg.sender != stream.sender) revert NotSender();
        if (!stream.active) revert StreamNotActive();

        uint256 remainingBalance = stream.balance;
        stream.active = false;
        stream.balance = 0;

        // Refund remaining balance to sender
        require(mETH.transfer(stream.sender, remainingBalance), "Transfer failed");

        emit StreamCancelled(streamId);
    }

    /// ===== View Functions =====

    /**
     * @notice Get user's stream IDs
     * @param user Address to query
     * @return Array of stream IDs
     */
    function getUserStreams(address user) external view returns (uint256[] memory) {
        return userStreams[user];
    }

    /**
     * @notice Get stream details
     * @param streamId Stream ID
     * @return Stream data
     */
    function getStream(uint256 streamId) external view returns (Stream memory) {
        return streams[streamId];
    }

    /// ===== Internal Functions =====

    /**
     * @notice Calculate claimable amount for a stream
     * @param stream Stream data
     * @return Claimable amount
     */
    function _getStreamableAmount(Stream storage stream) internal view returns (uint256) {
        if (!stream.active) return 0;

        uint256 elapsed = block.timestamp - stream.lastClaimTime;
        uint256 earned = elapsed * stream.ratePerSecond;

        // Return minimum of earned and remaining balance
        return earned < stream.balance ? earned : stream.balance;
    }
}
