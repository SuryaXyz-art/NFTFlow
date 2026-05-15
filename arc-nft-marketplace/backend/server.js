import dotenv from 'dotenv';
dotenv.config({ path: '../.env' });

import express from 'express';
import cors from 'cors';

// Route imports — created in prompt 4.2, 4.3, 4.4
import collectionsRouter from './routes/collections.js';
import nftsRouter from './routes/nfts.js';
import agentsRouter from './routes/agents.js';

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Routes
app.use('/api/collections', collectionsRouter);
app.use('/api/nfts', nftsRouter);
app.use('/api/agents', agentsRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: "ok", chain: "arc-testnet", chainId: 5042002 });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err.stack || err.message);
  res.status(500).json({ success: false, error: err.message || "Internal server error" });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Arc NFT Marketplace backend running on port ${PORT}`);
});

export default app;
