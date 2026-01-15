// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IYieldStreamer
 * @notice Interface for continuous yield streaming
 */
interface IYieldStreamer {
    /**
     * @notice Stream data structure
     * @param sender Address that created the stream
     * @param recipient Address receiving the stream
     * @param ratePerSecond mETH streamed per second
     * @param startTime When stream started
     * @param lastClaimTime Last time stream was claimed
     * @param balance Remaining streamable amount
     * @param active Whether stream is active
     */
    struct Stream {
        address sender;
        address recipient;
        uint256 ratePerSecond;
        uint256 startTime;
        uint256 lastClaimTime;
        uint256 balance;
        bool active;
    }

    /**
     * @notice Emitted when a stream is created
     * @param streamId Unique stream identifier
     * @param sender Creator of the stream
     * @param recipient Receiver of the stream
     */
    event StreamCreated(
        uint256 indexed streamId,
        address indexed sender,
        address indexed recipient
    );

    /**
     * @notice Emitted when stream is claimed
     * @param streamId Stream identifier
     * @param amount Amount claimed
     */
    event StreamClaimed(uint256 indexed streamId, uint256 amount);

    /**
     * @notice Emitted when stream is cancelled
     * @param streamId Stream identifier
     */
    event StreamCancelled(uint256 indexed streamId);

    /**
     * @notice Create a new yield stream
     * @param recipient Address to receive the stream
     * @param ratePerSecond Amount of mETH per second
     * @param duration Stream duration in seconds
     * @return streamId Unique identifier for the stream
     */
    function createStream(
        address recipient,
        uint256 ratePerSecond,
        uint256 duration
    ) external returns (uint256 streamId);

    /**
     * @notice Claim accumulated stream balance
     * @param streamId Stream to claim from
     * @return amount Amount claimed
     */
    function claimStream(uint256 streamId) external returns (uint256 amount);

    /**
     * @notice Get claimable amount for a stream
     * @param streamId Stream to query
     * @return Claimable amount
     */
    function getStreamableAmount(uint256 streamId) external view returns (uint256);

    /**
     * @notice Cancel stream and refund remaining balance
     * @param streamId Stream to cancel
     */
    function cancelStream(uint256 streamId) external;
}
