import { initiateDeveloperControlledWalletsClient } from '@circle-fin/developer-controlled-wallets';
import dotenv from 'dotenv';
import crypto from 'crypto';

dotenv.config({ path: '../../.env' }); // Adjusted since it's inside backend/services

let circleClient;

export function initCircleClient() {
  const apiKey = process.env.CIRCLE_API_KEY;
  const entitySecret = process.env.CIRCLE_ENTITY_SECRET;

  if (!apiKey || !entitySecret) {
    console.warn("Warning: CIRCLE_API_KEY or CIRCLE_ENTITY_SECRET is missing.");
  }

  circleClient = initiateDeveloperControlledWalletsClient({
    apiKey: apiKey || '',
    entitySecret: entitySecret || ''
  });

  return circleClient;
}

export async function createWalletSet(name) {
  if (!circleClient) initCircleClient();

  const response = await circleClient.initiateWalletSetCreation({
    name: name,
    idempotencyKey: crypto.randomUUID()
  });

  return { walletSetId: response.data?.walletSet?.id || response.data?.id };
}

export async function createAgentWallet(walletSetId) {
  if (!circleClient) initCircleClient();

  const response = await circleClient.createWallets({
    blockchains: ["ARC-TESTNET"],
    count: 1,
    walletSetId: walletSetId,
    idempotencyKey: crypto.randomUUID()
  });

  const wallet = response.data?.wallets?.[0] || response.data?.[0];
  return { walletId: wallet?.id, address: wallet?.address };
}

export async function getWalletBalance(walletId) {
  if (!circleClient) initCircleClient();

  const response = await circleClient.listWalletBalances({
    walletId: walletId
  });

  const balances = response.data?.tokenBalances || [];
  const usdcBalance = balances.find(b => b.token.symbol === 'USDC');
  return usdcBalance ? usdcBalance.amount : "0";
}

export async function executeAgentMint(walletId, contractAddress, toAddress, tokenURI) {
  if (!circleClient) initCircleClient();

  const response = await circleClient.createContractExecutionTransaction({
    walletId: walletId,
    contractAddress: contractAddress,
    abiFunctionSignature: "agentMint(address,string)",
    abiParameters: [toAddress, tokenURI],
    fee: {
      type: "level",
      config: {
        feeLevel: "MEDIUM"
      }
    },
    idempotencyKey: crypto.randomUUID()
  });

  return response.data?.id;
}
