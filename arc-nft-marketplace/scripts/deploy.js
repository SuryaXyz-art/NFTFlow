import dotenv from "dotenv";
dotenv.config();
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { ethers } from "ethers";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  console.log("Deploying ArcNFT to Arc Testnet...");

  const provider = new ethers.JsonRpcProvider("https://rpc.testnet.arc.network");
  const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

  // Read ABI and bytecode from artifacts
  const artifactPath = path.join(__dirname, "../artifacts/contracts/ArcNFT.sol/ArcNFT.json");
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf-8"));
  
  const ArcNFTFactory = new ethers.ContractFactory(artifact.abi, artifact.bytecode, wallet);

  const usdcAddress = "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238";
  
  console.log("Sending deployment transaction...");
  const arcNFT = await ArcNFTFactory.deploy("Arc Agent NFTs", "ARCNFT", usdcAddress);
  
  console.log("Waiting for deployment to complete...");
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
