const { ethers } = require("ethers");

// Connect to the local Hardhat Node
const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");

module.exports = { provider };
