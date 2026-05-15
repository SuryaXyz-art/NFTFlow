import dotenv from 'dotenv';
import { initCircleClient, executeAgentMint } from '../services/circleWalletService.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config({ path: '../../.env' }); // Adjusted for scripts path

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  try {
    // IMPORTANT: Run approveAgent.js first to approve this agent wallet on the contract
    const walletOutputPath = path.join(__dirname, 'testWalletOutput.json');
    if (!fs.existsSync(walletOutputPath)) {
      throw new Error("testWalletOutput.json not found. Run testCircleWallet.js first.");
    }

    const walletData = JSON.parse(fs.readFileSync(walletOutputPath, 'utf8'));
    const walletId = walletData.walletId;
    const toAddress = walletData.address; // Minting to itself

    const contractAddress = process.env.NFT_CONTRACT_ADDRESS;
    if (!contractAddress) {
      throw new Error("NFT_CONTRACT_ADDRESS not found in .env");
    }

    const circleClient = initCircleClient();
    console.log("Circle client initialized.");

    const tokenURI = "ipfs://QmTest123/metadata.json";

    console.log(`Executing agentMint...
      Wallet ID: ${walletId}
      Contract: ${contractAddress}
      To Address: ${toAddress}
      Token URI: ${tokenURI}`);

    const txId = await executeAgentMint(walletId, contractAddress, toAddress, tokenURI);
    console.log("Transaction ID returned by Circle:", txId);

    console.log("Waiting 5 seconds before checking status...");
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    try {
        const tx = await circleClient.getTransaction({ id: txId });
        console.log("Transaction Status:", tx?.data?.state || "UNKNOWN");
    } catch (e) {
        console.log("Could not fetch transaction status:", e.response?.data || e.message);
    }
    
  } catch (error) {
    console.error("Error executing agentMint:", error.response?.data || error.message);
  }
}

main();
