require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
    solidity: "0.8.24",
    networks: {
        hardhat: {
            chainId: 1337
        },
        sepolia: {
            url: process.env.BLOCKCHAIN_RPC_URL || "",
            accounts: process.env.BLOCKCHAIN_PRIVATE_KEY && process.env.BLOCKCHAIN_PRIVATE_KEY.startsWith("0x") ? [process.env.BLOCKCHAIN_PRIVATE_KEY] : []
        }
    }
};
