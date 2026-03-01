const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("BMRMS Smart Contracts", function () {
    let owner, user1, user2;
    let medicalRecords, consentManager, auditTrail;

    beforeEach(async function () {
        [owner, user1, user2] = await ethers.getSigners();

        const MedicalRecords = await ethers.getContractFactory("MedicalRecords");
        medicalRecords = await MedicalRecords.deploy();

        const ConsentManager = await ethers.getContractFactory("ConsentManager");
        consentManager = await ConsentManager.deploy();

        const AuditTrail = await ethers.getContractFactory("AuditTrail");
        auditTrail = await AuditTrail.deploy();
    });

    describe("MedicalRecords", function () {
        const recordId = "REC-123";
        const ipfsHash = "QmTestHash123456789";
        const recordHash = ethers.id("test-record-content");

        it("Should allow the owner to store a record hash", async function () {
            await expect(medicalRecords.storeRecord(recordId, ipfsHash, recordHash))
                .to.emit(medicalRecords, "RecordStored")
                .withArgs(recordId, ipfsHash, recordHash, (anyValue) => true);

            const storedHash = await medicalRecords.getRecordHash(recordId);
            expect(storedHash).to.equal(recordHash);
        });

        it("Should prevent non-owners from storing records", async function () {
            await expect(
                medicalRecords.connect(user1).storeRecord(recordId, ipfsHash, recordHash)
            ).to.be.revertedWith("Only owner can call this function");
        });

        it("Should accurately verify a record hash", async function () {
            await medicalRecords.storeRecord(recordId, ipfsHash, recordHash);

            expect(await medicalRecords.verifyRecord(recordId, recordHash)).to.be.true;
            expect(await medicalRecords.verifyRecord(recordId, ethers.id("wrong-hash"))).to.be.false;
        });

        it("Should prevent duplicate record IDs", async function () {
            await medicalRecords.storeRecord(recordId, ipfsHash, recordHash);
            await expect(
                medicalRecords.storeRecord(recordId, "QmAnotherHash", ethers.id("another"))
            ).to.be.revertedWith("Record ID already exists");
        });
    });

    describe("ConsentManager", function () {
        const consentId = "CONS-456";
        const patientId = "PAT-001";
        const doctorId = "DOC-002";
        const accessLevel = "full";

        it("Should allow owner to grant consent", async function () {
            await expect(consentManager.grantConsent(consentId, patientId, doctorId, accessLevel))
                .to.emit(consentManager, "ConsentGranted")
                .withArgs(consentId, patientId, doctorId, accessLevel, (anyValue) => true);

            const [isActive, level] = await consentManager.checkConsent(consentId);
            expect(isActive).to.be.true;
            expect(level).to.equal(accessLevel);
        });

        it("Should allow owner to revoke consent", async function () {
            await consentManager.grantConsent(consentId, patientId, doctorId, accessLevel);

            await expect(consentManager.revokeConsent(consentId))
                .to.emit(consentManager, "ConsentRevoked")
                .withArgs(consentId, (anyValue) => true);

            const [isActive, level] = await consentManager.checkConsent(consentId);
            expect(isActive).to.be.false;
            expect(level).to.equal(accessLevel); // Access level string remains, but it's inactive
        });

        it("Should prevent checking non-existent consent", async function () {
            await expect(consentManager.checkConsent("fake-id")).to.be.revertedWith("Consent not found");
        });
    });

    describe("AuditTrail", function () {
        it("Should log an audit event and increment counter", async function () {
            expect(await auditTrail.getEventCount()).to.equal(0);

            await expect(auditTrail.logEvent("record_created", "USER-1", "REC-1", "MedicalRecord"))
                .to.emit(auditTrail, "AuditEvent")
                .withArgs("record_created", "USER-1", "REC-1", "MedicalRecord", (anyValue) => true);

            expect(await auditTrail.getEventCount()).to.equal(1);
        });

        it("Should prevent non-owners from logging events", async function () {
            await expect(
                auditTrail.connect(user1).logEvent("login", "USER-1", "N/A", "System")
            ).to.be.revertedWith("Only owner can call this function");
        });
    });
});
