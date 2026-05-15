require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { executeAgentMint } = require("../services/circleWalletService");

async function main() {
  const testWalletOutputPath = path.join(__dirname, "testWalletOutput.json");
  const testWalletOutput = JSON.parse(fs.readFileSync(testWalletOutputPath, "utf8"));
  const walletId = testWalletOutput.walletId;
  const agentAddress = testWalletOutput.address || testWalletOutput.agentAddress;

  const deploymentsPath = path.join(__dirname, "../../deployments.json");
  const deployments = JSON.parse(fs.readFileSync(deploymentsPath, "utf8"));
  const NFT_CONTRACT_ADDRESS = deployments.arcNFT;

  console.log("Executing agent mint...");
  const response = await executeAgentMint(
    walletId,
    NFT_CONTRACT_ADDRESS,
    agentAddress,
    "ipfs://QmTestABC123"
  );

  console.log(response);
  console.log("Transaction ID: " + response.id);
}

main().catch(console.error);