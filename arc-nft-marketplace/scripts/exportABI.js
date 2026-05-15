import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function main() {
  const artifactPath = path.join(__dirname, "../artifacts/contracts/ArcNFT.sol/ArcNFT.json");
  
  if (!fs.existsSync(artifactPath)) {
    console.error("Artifact not found! Please run 'npx hardhat compile' first.");
    process.exit(1);
  }

  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
  const abi = artifact.abi;

  const backendDir = path.join(__dirname, "../backend/abi");
  const frontendDir = path.join(__dirname, "../frontend/src/abi");

  if (!fs.existsSync(backendDir)) {
    fs.mkdirSync(backendDir, { recursive: true });
  }
  if (!fs.existsSync(frontendDir)) {
    fs.mkdirSync(frontendDir, { recursive: true });
  }

  fs.writeFileSync(path.join(backendDir, "ArcNFT.json"), JSON.stringify(abi, null, 2));
  fs.writeFileSync(path.join(frontendDir, "ArcNFT.json"), JSON.stringify(abi, null, 2));

  console.log("ABI exported successfully to backend and frontend!");
}

main();
