const express = require("express");
const multer = require("multer");
const pinataSDK = require("@pinata/sdk");
const stream = require("stream");
const path = require("path");
const fs = require("fs");
const { executeAgentMint, initCircleClient } = require("../services/circleWalletService");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

const pinata = new pinataSDK({
  pinataApiKey: process.env.PINATA_API_KEY,
  pinataSecretApiKey: process.env.PINATA_SECRET_KEY
});

router.post("/upload", upload.single("image"), async (req, res, next) => {
  try {
    const { name, description } = req.body;

    if (!req.file) {
      return res.status(400).json({ error: "Image file is required" });
    }

    const readableStreamForFile = new stream.Readable();
    readableStreamForFile.push(req.file.buffer);
    readableStreamForFile.push(null);

    const options = {
      pinataMetadata: {
        name: req.file.originalname || "nft-image",
      }
    };

    const imageResult = await pinata.pinFileToIPFS(readableStreamForFile, options);
    const imageHash = imageResult.IpfsHash;

    const metadata = {
      name,
      description,
      image: "ipfs://" + imageHash,
      attributes: []
    };

    const metadataResult = await pinata.pinJSONToIPFS(metadata);
    const metadataHash = metadataResult.IpfsHash;

    res.json({
      tokenURI: "ipfs://" + metadataHash,
      imageHash,
      metadataHash
    });
  } catch (error) {
    next(error);
  }
});

router.post("/mint", async (req, res, next) => {
  try {
    const { walletId, toAddress, tokenURI } = req.body;
    
    let contractAddress = process.env.NFT_CONTRACT_ADDRESS;
    if (!contractAddress) {
      const deploymentsPath = path.join(__dirname, "../../deployments.json");
      if (fs.existsSync(deploymentsPath)) {
        const deployments = JSON.parse(fs.readFileSync(deploymentsPath, "utf8"));
        contractAddress = deployments.arcNFT;
      }
    }

    const response = await executeAgentMint(
      walletId,
      contractAddress,
      toAddress,
      tokenURI
    );

    res.json({
      success: true,
      transactionId: response.id,
      toAddress,
      tokenURI
    });
  } catch (error) {
    next(error);
  }
});

router.get("/tx/:transactionId", async (req, res, next) => {
  try {
    const { transactionId } = req.params;
    const client = initCircleClient();
    const response = await client.getTransaction({ id: transactionId });
    res.json(response.data);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
