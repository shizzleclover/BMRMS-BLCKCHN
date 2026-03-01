// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract MedicalRecords {
    address public owner;

    struct Record {
        string ipfsHash;
        bytes32 recordHash;
        uint256 timestamp;
        bool exists;
    }

    // Mapping from recordId to Record
    mapping(string => Record) private records;

    event RecordStored(
        string indexed recordId,
        string ipfsHash,
        bytes32 recordHash,
        uint256 timestamp
    );

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    /**
     * @dev Store a new medical record hash on the blockchain.
     * Only the backend (owner) can call this after verifying the user's permissions.
     */
    function storeRecord(
        string memory recordId,
        string memory ipfsHash,
        bytes32 recordHash
    ) external onlyOwner {
        require(!records[recordId].exists, "Record ID already exists");

        records[recordId] = Record({
            ipfsHash: ipfsHash,
            recordHash: recordHash,
            timestamp: block.timestamp,
            exists: true
        });

        emit RecordStored(recordId, ipfsHash, recordHash, block.timestamp);
    }

    /**
     * @dev Retrieve the stored hash for a given record.
     */
    function getRecordHash(string memory recordId) external view returns (bytes32) {
        require(records[recordId].exists, "Record not found");
        return records[recordId].recordHash;
    }

    /**
     * @dev Verify if a provided hash matches the stored hash for a record.
     */
    function verifyRecord(string memory recordId, bytes32 providedHash) external view returns (bool) {
        require(records[recordId].exists, "Record not found");
        return records[recordId].recordHash == providedHash;
    }
}
