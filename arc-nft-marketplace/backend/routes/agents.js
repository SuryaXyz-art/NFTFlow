const express = require("express");
const fs = require("fs");
const path = require("path");
const { createWalletSet, createAgentWallet, getWalletBalance } = require("../services/circleWalletService");

const router = express.Router();
const dataFile = path.join(__dirname, "../data/agents.json");

if (!fs.existsSync(path.dirname(dataFile))) {
  fs.mkdirSync(path.dirname(dataFile), { recursive: true });
}
if (!fs.existsSync(dataFile)) {
  fs.writeFileSync(dataFile, "[]");
}

router.post("/", async (req, res, next) => {
  try {
    const { agentName } = req.body;
    const { walletSetId } = await createWalletSet(agentName);
    const { walletId, address } = await createAgentWallet(walletSetId);

    const newAgent = {
      agentName,
      walletSetId,
      walletId,
      address,
      createdAt: new Date().toISOString()
    };

    const agents = JSON.parse(fs.readFileSync(dataFile, "utf8"));
    agents.push(newAgent);
    fs.writeFileSync(dataFile, JSON.stringify(agents, null, 2));

    res.status(201).json(newAgent);
  } catch (err) {
    next(err);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const agents = JSON.parse(fs.readFileSync(dataFile, "utf8"));
    res.json(agents);
  } catch (err) {
    next(err);
  }
});

router.get("/:walletId/balance", async (req, res, next) => {
  try {
    const { walletId } = req.params;
    const balances = await getWalletBalance(walletId);
    res.json({ walletId, balances });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
