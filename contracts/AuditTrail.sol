// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract AuditTrail {
    address public owner;
    uint256 private eventCount;

    event AuditEvent(
        string action,
        string indexed userId,
        string resourceId,
        string resourceType,
        uint256 timestamp
    );

    constructor() {
        owner = msg.sender;
        eventCount = 0;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    /**
     * @dev Log an immutable audit event on the blockchain.
     * Note: This costs gas, so only critical events should be logged.
     */
    function logEvent(
        string memory action,
        string memory userId,
        string memory resourceId,
        string memory resourceType
    ) external onlyOwner {
        eventCount++;
        emit AuditEvent(action, userId, resourceId, resourceType, block.timestamp);
    }

    /**
     * @dev Get total number of events logged by this contract.
     */
    function getEventCount() external view returns (uint256) {
        return eventCount;
    }
}
