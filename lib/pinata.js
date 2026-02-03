const PINATA_API_KEY = process.env.PINATA_API_KEY;
const PINATA_SECRET_KEY = process.env.PINATA_SECRET_KEY;
const PINATA_GATEWAY = process.env.PINATA_GATEWAY || 'https://gateway.pinata.cloud/ipfs';

/**
 * Upload a file to IPFS via Pinata
 * @param {Buffer|Blob} fileBuffer - The file data
 * @param {string} fileName - Name of the file
 * @param {object} metadata - Optional metadata for the pin
 * @returns {Promise<{ipfsHash: string, ipfsUrl: string}>}
 */
export async function uploadFileToPinata(fileBuffer, fileName, metadata = {}) {
  // 1. Debugging: Check what the server actually sees
  console.log("--- Pinata Debug Log ---");
  console.log("Buffer size:", fileBuffer.length);
  console.log("JWT present:", !!process.env.PINATA_JWT);
  console.log("Using Gateway:", process.env.PINATA_GATEWAY);

  const formData = new FormData();
  const blob = new Blob([fileBuffer]);
  formData.append('file', blob, fileName);
  
  formData.append('pinataMetadata', JSON.stringify({
    name: fileName,
    keyvalues: metadata
  }));
  
  formData.append('pinataOptions', JSON.stringify({ cidVersion: 1 }));
  
  const response = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
    method: 'POST',
    headers: {
      // Use JWT for more reliable authentication
      'Authorization': `Bearer ${process.env.PINATA_JWT}`
    },
    body: formData
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    console.error("Pinata API Detailed Error:", errorText);
    throw new Error(`Pinata upload failed: ${errorText}`);
  }
  
  const result = await response.json();
  console.log("Upload Success! CID:", result.IpfsHash);
  
  return {
    ipfsHash: result.IpfsHash,
    // Use the Gateway from your .env and ensure it handles the slash correctly
    ipfsUrl: `${process.env.PINATA_GATEWAY}/${result.IpfsHash}`
  };
}

/**
 * Upload JSON metadata to IPFS via Pinata
 * @param {object} jsonData - The JSON data to upload
 * @param {string} name - Name for the pin
 * @returns {Promise<{ipfsHash: string, ipfsUrl: string}>}
 */
export async function uploadJsonToPinata(jsonData, name) {
  const response = await fetch('https://api.pinata.cloud/pinning/pinJSONToIPFS', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'pinata_api_key': PINATA_API_KEY,
      'pinata_secret_api_key': PINATA_SECRET_KEY,
    },
    body: JSON.stringify({
      pinataContent: jsonData,
      pinataMetadata: {
        name: name
      },
      pinataOptions: {
        cidVersion: 1
      }
    })
  });
  
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Pinata JSON upload failed: ${error}`);
  }
  
  const result = await response.json();
  
  return {
    ipfsHash: result.IpfsHash,
    ipfsUrl: `${PINATA_GATEWAY}/${result.IpfsHash}`
  };
}

/**
 * Create ARC-3 compliant NFT metadata
 * @param {object} params - NFT parameters
 * @returns {object} ARC-3 metadata
 */
export function createARC3Metadata(params) {
  const {
    name,
    description,
    imageUrl,
    category,
    tags,
    creator,
    licensable,
    licenseFeeUsd,
    properties = {}
  } = params;
  
  return {
    name,
    description,
    image: imageUrl,
    image_mimetype: 'image/png',
    external_url: `https://metawork.studio/ip/${name.toLowerCase().replace(/\s+/g, '-')}`,
    properties: {
      category,
      tags: tags || [],
      creator,
      licensable: licensable || false,
      license_fee_usd: licenseFeeUsd || 0,
      created_at: new Date().toISOString(),
      ...properties
    }
  };
}
