import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initCircleClient, createWalletSet, createAgentWallet, getWalletBalance } from '../services/circleWalletService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = Router();
const DATA_DIR = path.join(__dirname, '../data');
const AGENTS_FILE = path.join(DATA_DIR, 'agents.json');

// Ensure data directory and agents.json exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(AGENTS_FILE)) {
  fs.writeFileSync(AGENTS_FILE, JSON.stringify([], null, 2));
}

// Ensure Circle client is initialized
initCircleClient();

// POST /api/agents/create
// Body: { agentName }
router.post('/create', async (req, res, next) => {
  try {
    const { agentName } = req.body;

    if (!agentName) {
      return res.status(400).json({ success: false, error: "agentName is required" });
    }

    const { walletSetId } = await createWalletSet(agentName);
    const { walletId, address } = await createAgentWallet(walletSetId);

    const agentData = { agentName, walletSetId, walletId, address, createdAt: new Date().toISOString() };

    // Append to agents.json
    const agents = JSON.parse(fs.readFileSync(AGENTS_FILE, 'utf8'));
    agents.push(agentData);
    fs.writeFileSync(AGENTS_FILE, JSON.stringify(agents, null, 2));

    res.json({ success: true, agentName, walletSetId, walletId, address });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/agents
// Returns array of all agents
router.get('/', async (req, res, next) => {
  try {
    const agents = JSON.parse(fs.readFileSync(AGENTS_FILE, 'utf8'));
    res.json(agents);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/agents/:walletId/balance
// Returns USDC balance for the wallet
router.get('/:walletId/balance', async (req, res, next) => {
  try {
    const { walletId } = req.params;
    const balance = await getWalletBalance(walletId);
    res.json({ walletId, balance });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
