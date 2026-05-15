import { Router } from 'express';
import multer from 'multer';
import { initCircleClient, executeAgentMint } from '../services/circleWalletService.js';
import { uploadImageToPinata, uploadMetadataToPinata, buildTokenURI } from '../services/ipfsService.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// Ensure Circle client is initialized
initCircleClient();

// POST /api/nfts/mint
// Body: { walletId, toAddress, tokenURI }
router.post('/mint', async (req, res, next) => {
  try {
    const { walletId, toAddress, tokenURI } = req.body;

    if (!walletId || !toAddress || !tokenURI) {
      return res.status(400).json({ success: false, error: "walletId, toAddress, and tokenURI are required" });
    }

    const transactionId = await executeAgentMint(
      walletId,
      process.env.NFT_CONTRACT_ADDRESS,
      toAddress,
      tokenURI
    );

    res.json({ success: true, transactionId, toAddress, tokenURI });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/nfts/tx/:transactionId
// Fetches transaction status from Circle API
router.get('/tx/:transactionId', async (req, res, next) => {
  try {
    const { transactionId } = req.params;
    const client = initCircleClient();
    const response = await client.getTransaction({ id: transactionId });
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/nfts/upload
// Accepts multipart form: field "image" + body fields: name, description
router.post('/upload', upload.single('image'), async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const file = req.file;

    if (!file || !name || !description) {
      return res.status(400).json({ success: false, error: "image file, name, and description are required" });
    }

    // Upload image to Pinata
    const imageHash = await uploadImageToPinata(file.buffer, file.originalname);

    // Build and upload metadata
    const metadata = {
      name,
      description,
      image: `ipfs://${imageHash}`,
      attributes: []
    };
    const metadataHash = await uploadMetadataToPinata(metadata);
    const tokenURI = buildTokenURI(metadataHash);

    res.json({ tokenURI, metadataHash, imageHash });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
