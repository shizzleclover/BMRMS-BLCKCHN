const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
    console.log(`Deploying contracts to native network: ${hre.network.name}`);

    // Deploy MedicalRecords
    const MedicalRecords = await hre.ethers.getContractFactory("MedicalRecords");
    const medicalRecords = await MedicalRecords.deploy();
    await medicalRecords.waitForDeployment();
    const medicalRecordsAddress = await medicalRecords.getAddress();
    console.log(`✅ MedicalRecords deployed to: ${medicalRecordsAddress}`);

    // Deploy ConsentManager
    const ConsentManager = await hre.ethers.getContractFactory("ConsentManager");
    const consentManager = await ConsentManager.deploy();
    await consentManager.waitForDeployment();
    const consentManagerAddress = await consentManager.getAddress();
    console.log(`✅ ConsentManager deployed to: ${consentManagerAddress}`);

    // Deploy AuditTrail
    const AuditTrail = await hre.ethers.getContractFactory("AuditTrail");
    const auditTrail = await AuditTrail.deploy();
    await auditTrail.waitForDeployment();
    const auditTrailAddress = await auditTrail.getAddress();
    console.log(`✅ AuditTrail deployed to: ${auditTrailAddress}`);

    // Save deployment addresses to a file so backend can use it
    const deploymentData = {
        network: hre.network.name,
        timestamp: new Date().toISOString(),
        contracts: {
            MedicalRecords: medicalRecordsAddress,
            ConsentManager: consentManagerAddress,
            AuditTrail: auditTrailAddress
        }
    };

    const deploymentsFile = path.join(__dirname, '..', `deployments-${hre.network.name}.json`);
    fs.writeFileSync(deploymentsFile, JSON.stringify(deploymentData, null, 2));
    console.log(`\n📄 Deployment addresses saved to ${deploymentsFile}`);

    if (hre.network.name !== 'hardhat' && hre.network.name !== 'localhost') {
        console.log(`\n\n📌 NEXT STEPS: Update your .env file with these addresses:`);
        console.log(`RECORD_CONTRACT_ADDRESS=${medicalRecordsAddress}`);
        console.log(`CONSENT_CONTRACT_ADDRESS=${consentManagerAddress}`);
        console.log(`AUDIT_CONTRACT_ADDRESS=${auditTrailAddress}`);
    }
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
