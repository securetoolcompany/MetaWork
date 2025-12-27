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
  const formData = new FormData();
  
  // Create a Blob from the buffer
  const blob = new Blob([fileBuffer]);
  formData.append('file', blob, fileName);
  
  // Add pinata metadata
  const pinataMetadata = JSON.stringify({
    name: fileName,
    ...metadata
  });
  formData.append('pinataMetadata', pinataMetadata);
  
  // Add pinata options
  const pinataOptions = JSON.stringify({
    cidVersion: 1
  });
  formData.append('pinataOptions', pinataOptions);
  
  const response = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
    method: 'POST',
    headers: {
      'pinata_api_key': PINATA_API_KEY,
      'pinata_secret_api_key': PINATA_SECRET_KEY,
    },
    body: formData
  });
  
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Pinata upload failed: ${error}`);
  }
  
  const result = await response.json();
  
  return {
    ipfsHash: result.IpfsHash,
    ipfsUrl: `${PINATA_GATEWAY}/${result.IpfsHash}`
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
