require("dotenv").config();
const { initiateDeveloperControlledWalletsClient } = require("@circle-fin/developer-controlled-wallets");

let circleClient = null;

function initCircleClient() {
  if (!circleClient) {
    circleClient = initiateDeveloperControlledWalletsClient({
      apiKey: process.env.CIRCLE_API_KEY,
      entitySecret: process.env.CIRCLE_ENTITY_SECRET,
    });
  }
  return circleClient;
}

async function createWalletSet(name) {
  const client = initCircleClient();
  const response = await client.createWalletSet({ name });
  return { walletSetId: response.data.walletSet.id };
}

async function createAgentWallet(walletSetId) {
  const client = initCircleClient();
  const response = await client.createWallets({
    walletSetId,
    blockchains: ["ARC-TESTNET"],
    count: 1,
  });
  const wallet = response.data.wallets[0];
  return { walletId: wallet.id, address: wallet.address };
}

async function getWalletBalance(walletId) {
  const client = initCircleClient();
  const response = await client.listWalletBalances({ id: walletId });
  return response.data.tokenBalances;
}

async function executeAgentMint(walletId, contractAddress, toAddress, tokenURI) {
  const client = initCircleClient();
  const response = await client.createContractExecutionTransaction({
    walletId,
    contractAddress,
    abiFunctionSignature: "agentMint(address,string)",
    abiParameters: [toAddress, tokenURI],
    fee: { type: "level", config: { feeLevel: "MEDIUM" } }
  });
  return response.data;
}

module.exports = {
  initCircleClient,
  createWalletSet,
  createAgentWallet,
  getWalletBalance,
  executeAgentMint
};
