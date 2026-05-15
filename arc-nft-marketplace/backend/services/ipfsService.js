import pinataSDK from '@pinata/sdk';
import { Readable } from 'stream';
import dotenv from 'dotenv';

dotenv.config({ path: '../../.env' });

let pinata;

function initPinata() {
  if (!pinata) {
    const apiKey = process.env.PINATA_API_KEY;
    const secretKey = process.env.PINATA_SECRET_KEY;

    if (!apiKey || !secretKey) {
      throw new Error("PINATA_API_KEY and PINATA_SECRET_KEY must be set in .env");
    }

    pinata = new pinataSDK(apiKey, secretKey);
  }
  return pinata;
}

/**
 * Upload an image file buffer to Pinata IPFS.
 * @param {Buffer} fileBuffer - The image file buffer
 * @param {string} fileName - Original file name
 * @returns {string} IPFS hash (CID)
 */
export async function uploadImageToPinata(fileBuffer, fileName) {
  const client = initPinata();

  const stream = Readable.from(fileBuffer);
  stream.path = fileName; // Pinata SDK requires a path property on the stream

  const options = {
    pinataMetadata: {
      name: fileName
    }
  };

  const result = await client.pinFileToIPFS(stream, options);
  return result.IpfsHash;
}

/**
 * Upload JSON metadata to Pinata IPFS.
 * @param {Object} metadata - { name, description, image, attributes }
 * @returns {string} IPFS hash (CID)
 */
export async function uploadMetadataToPinata(metadata) {
  const client = initPinata();

  const options = {
    pinataMetadata: {
      name: `${metadata.name}-metadata`
    }
  };

  const result = await client.pinJSONToIPFS(metadata, options);
  return result.IpfsHash;
}

/**
 * Build a full tokenURI from an IPFS metadata hash.
 * @param {string} metadataHash - The IPFS CID of the metadata JSON
 * @returns {string} Full ipfs:// URI
 */
export function buildTokenURI(metadataHash) {
  return `ipfs://${metadataHash}`;
}
