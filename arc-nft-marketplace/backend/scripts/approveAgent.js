require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { ethers } = require("ethers");

async function main() {
  const testWalletOutputPath = path.join(__dirname, "testWalletOutput.json");
  const testWalletOutput = JSON.parse(fs.readFileSync(testWalletOutputPath, "utf8"));
  const agentWalletAddress = testWalletOutput.address || testWalletOutput.agentAddress;

  const deploymentsPath = path.join(__dirname, "../../deployments.json");
  let NFT_CONTRACT_ADDRESS = process.env.NFT_CONTRACT_ADDRESS;
  if (!NFT_CONTRACT_ADDRESS) {
    const deployments = JSON.parse(fs.readFileSync(deploymentsPath, "utf8"));
    NFT_CONTRACT_ADDRESS = deployments.arcNFT;
  }

  const rpcUrl = "https://rpc.testnet.arc.network";
  const provider = new ethers.JsonRpcProvider(rpcUrl);
  const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

  const abiPath = path.join(__dirname, "../abi/ArcNFT.json");
  const abi = JSON.parse(fs.readFileSync(abiPath, "utf8"));

  const contract = new ethers.Contract(NFT_CONTRACT_ADDRESS, abi, wallet);

  console.log(`Approving agent: ${agentWalletAddress}...`);
  const tx = await contract.approveAgent(agentWalletAddress);
  await tx.wait();

  console.log("Agent approved: " + tx.hash);
}

main().catch(console.error);