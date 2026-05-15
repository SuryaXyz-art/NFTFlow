import dotenv from "dotenv";
dotenv.config();
import hardhat from "hardhat";
const { ethers } = hardhat;
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  console.log("Deploying ArcNFT to Arc Testnet...");

  const ArcNFT = await ethers.getContractFactory("ArcNFT");
  const usdcAddress = "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238";
  
  const arcNFT = await ArcNFT.deploy("Arc Agent NFTs", "ARCNFT", usdcAddress);
  await arcNFT.waitForDeployment();
  const address = await arcNFT.getAddress();

  console.log(`ArcNFT deployed to: ${address}`);

  // Wait for 2 block confirmations
  console.log("Waiting for 2 block confirmations...");
  const receipt = await arcNFT.deploymentTransaction().wait(2);
  console.log(`Confirmed in block: ${receipt.blockNumber}`);

  // Write deployments.json
  const deploymentsPath = path.join(__dirname, "../deployments.json");
  const deploymentData = {
    arcNFT: address,
    network: "arc_testnet"
  };
  fs.writeFileSync(deploymentsPath, JSON.stringify(deploymentData, null, 2));
  console.log("Deployment address saved to deployments.json");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
