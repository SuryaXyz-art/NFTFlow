import { initCircleClient, createWalletSet, createAgentWallet } from '../services/circleWalletService.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  try {
    initCircleClient();
    console.log("Circle client initialized.");

    console.log("Creating WalletSet 'TestAgentSet'...");
    const { walletSetId } = await createWalletSet("TestAgentSet");
    console.log("WalletSet ID:", walletSetId);

    console.log("Creating wallet on ARC-TESTNET...");
    const { walletId, address } = await createAgentWallet(walletSetId);
    console.log("Wallet ID:", walletId);
    console.log("Wallet Address:", address);

    const outputPath = path.join(__dirname, 'testWalletOutput.json');
    const outputData = {
      walletSetId,
      walletId,
      address
    };
    fs.writeFileSync(outputPath, JSON.stringify(outputData, null, 2));
    console.log(`Saved output to ${outputPath}`);
  } catch (error) {
    console.error("Error testing Circle Wallet:", error.response?.data || error.message);
  }
}

main();
