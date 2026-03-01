// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract ConsentManager {
    address public owner;

    struct Consent {
        bool isActive;
        string patientId;
        string doctorId;
        string accessLevel;
        uint256 grantedAt;
        uint256 revokedAt;
        bool exists;
    }

    // Mapping from consentId to Consent
    mapping(string => Consent) private consents;

    event ConsentGranted(
        string indexed consentId,
        string indexed patientId,
        string indexed doctorId,
        string accessLevel,
        uint256 timestamp
    );

    event ConsentRevoked(
        string indexed consentId,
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
     * @dev Record a user granting consent.
     */
    function grantConsent(
        string memory consentId,
        string memory patientId,
        string memory doctorId,
        string memory accessLevel
    ) external onlyOwner {
        require(!consents[consentId].exists, "Consent ID already exists");

        consents[consentId] = Consent({
            isActive: true,
            patientId: patientId,
            doctorId: doctorId,
            accessLevel: accessLevel,
            grantedAt: block.timestamp,
            revokedAt: 0,
            exists: true
        });

        emit ConsentGranted(consentId, patientId, doctorId, accessLevel, block.timestamp);
    }

    /**
     * @dev Record a user revoking consent.
     */
    function revokeConsent(string memory consentId) external onlyOwner {
        require(consents[consentId].exists, "Consent not found");
        require(consents[consentId].isActive, "Consent already revoked");

        consents[consentId].isActive = false;
        consents[consentId].revokedAt = block.timestamp;

        emit ConsentRevoked(consentId, block.timestamp);
    }

    /**
     * @dev Check the status of a specific consent ID.
     */
    function checkConsent(string memory consentId) external view returns (bool isActive, string memory accessLevel) {
        require(consents[consentId].exists, "Consent not found");
        return (consents[consentId].isActive, consents[consentId].accessLevel);
    }
}
