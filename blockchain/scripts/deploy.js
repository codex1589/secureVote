const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contract with account:", deployer.address);

  const Voting = await hre.ethers.getContractFactory("VotingLedger");
  const voting = await Voting.deploy();
  await voting.waitForDeployment();
  const address = await voting.getAddress();

  console.log("VotingLedger deployed to:", address);

  // Save the contract address and ABI to the server directory
  const serverPath = path.join(__dirname, "../../server/blockchain");
  if (!fs.existsSync(serverPath)) {
    fs.mkdirSync(serverPath, { recursive: true });
  }

  const contractData = {
    address: address,
    abi: JSON.parse(voting.interface.formatJson())
  };

  fs.writeFileSync(
    path.join(serverPath, "ContractData.json"),
    JSON.stringify(contractData, null, 2)
  );

  console.log("Contract data saved to server/blockchain/ContractData.json");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
