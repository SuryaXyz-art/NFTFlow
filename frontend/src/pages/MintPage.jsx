import { useState } from 'react';
import { useAccount, useConnect, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { injected } from 'wagmi/connectors';
import arcNftAbi from '../abi/ArcNFT.json';

const USDC_ADDRESS = '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238';
const NFT_CONTRACT_ADDRESS = import.meta.env.VITE_NFT_CONTRACT_ADDRESS;
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Minimal ERC20 ABI for approve
const erc20Abi = [
  {
    "constant": false,
    "inputs": [
      { "name": "spender", "type": "address" },
      { "name": "amount", "type": "uint256" }
    ],
    "name": "approve",
    "outputs": [{ "name": "", "type": "bool" }],
    "payable": false,
    "stateMutability": "nonpayable",
    "type": "function"
  }
];

export default function MintPage() {
  const { isConnected } = useAccount();
  const { connect } = useConnect();
  
  const [file, setFile] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [tokenUri, setTokenUri] = useState('');
  const [uploadStatus, setUploadStatus] = useState('');

  // USDC Approve hook
  const { 
    data: approveHash, 
    writeContract: approveUSDC,
    isPending: isApproving 
  } = useWriteContract();
  
  const { 
    isLoading: isApproveWaiting, 
    isSuccess: isApproveSuccess 
  } = useWaitForTransactionReceipt({ hash: approveHash });

  // Mint NFT hook
  const { 
    data: mintHash, 
    writeContract: mintNFT,
    isPending: isMinting 
  } = useWriteContract();

  const { 
    isLoading: isMintWaiting, 
    isSuccess: isMintSuccess 
  } = useWaitForTransactionReceipt({ hash: mintHash });

  const handleUpload = async () => {
    if (!file) {
      setUploadStatus('Please select a file.');
      return;
    }
    
    setUploadStatus('Uploading to backend...');
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('name', name);
      formData.append('description', description);

      const response = await fetch(`${API_URL}/api/nfts/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`);
      }

      const data = await response.json();
      setTokenUri(data.tokenURI);
      setUploadStatus(`Upload successful! Token URI: ${data.tokenURI}`);
    } catch (error) {
      console.error(error);
      setUploadStatus(`Upload error: ${error.message}`);
    }
  };

  const handleApprove = () => {
    if (!NFT_CONTRACT_ADDRESS) {
      alert("VITE_NFT_CONTRACT_ADDRESS environment variable is not set");
      return;
    }
    // Assume 10 USDC mint price (10 * 10^6 for 6 decimals)
    const amount = BigInt(10 * 1000000); 
    approveUSDC({
      address: USDC_ADDRESS,
      abi: erc20Abi,
      functionName: 'approve',
      args: [NFT_CONTRACT_ADDRESS, amount],
    });
  };

  const handleMint = () => {
    if (!NFT_CONTRACT_ADDRESS) {
      alert("VITE_NFT_CONTRACT_ADDRESS environment variable is not set");
      return;
    }
    if (!tokenUri) {
      alert("Upload image to IPFS first to get Token URI");
      return;
    }

    mintNFT({
      address: NFT_CONTRACT_ADDRESS,
      abi: arcNftAbi.abi || arcNftAbi,
      functionName: 'publicMint',
      args: [tokenUri],
    });
  };

  const containerStyle = { maxWidth: '600px', margin: '0 auto', backgroundColor: '#1e1e1e', padding: '2rem', borderRadius: '8px', border: '1px solid #333' };
  const inputStyle = { width: '100%', padding: '0.8rem', marginBottom: '1rem', borderRadius: '4px', border: '1px solid #444', backgroundColor: '#2d2d2d', color: '#fff', boxSizing: 'border-box' };
  const buttonStyle = { padding: '0.8rem 1.5rem', backgroundColor: '#3b82f6', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', marginRight: '1rem', marginBottom: '1rem' };
  const disabledButtonStyle = { ...buttonStyle, backgroundColor: '#555', cursor: 'not-allowed' };
  
  return (
    <div style={containerStyle}>
      <h2 style={{ borderBottom: '1px solid #333', paddingBottom: '1rem', marginBottom: '1.5rem' }}>Mint New NFT</h2>
      
      {!isConnected ? (
        <button style={buttonStyle} onClick={() => connect({ connector: injected() })}>
          Connect Wallet
        </button>
      ) : (
        <>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>NFT Image</label>
            <input type="file" onChange={(e) => setFile(e.target.files[0])} style={inputStyle} />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="NFT Name" style={inputStyle} />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="NFT Description" style={{ ...inputStyle, minHeight: '100px', resize: 'vertical' }} />
          </div>

          <div style={{ backgroundColor: '#2d2d2d', padding: '1rem', borderRadius: '4px', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem' }}>Step 1: Upload to IPFS</h3>
            <button onClick={handleUpload} style={!file ? disabledButtonStyle : buttonStyle} disabled={!file}>
              Upload to IPFS
            </button>
            {uploadStatus && <p style={{ fontSize: '0.9rem', color: '#aaa', wordBreak: 'break-all' }}>{uploadStatus}</p>}
          </div>

          <div style={{ backgroundColor: '#2d2d2d', padding: '1rem', borderRadius: '4px', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem' }}>Step 2: Approve USDC</h3>
            <button onClick={handleApprove} style={isApproving || isApproveWaiting ? disabledButtonStyle : buttonStyle} disabled={isApproving || isApproveWaiting}>
              {isApproving || isApproveWaiting ? 'Approving...' : 'Approve USDC'}
            </button>
            {approveHash && <p style={{ fontSize: '0.9rem', color: '#aaa', wordBreak: 'break-all' }}>Tx: {approveHash}</p>}
            {isApproveSuccess && <p style={{ color: '#4caf50', margin: '0.5rem 0 0 0' }}>Approved successfully!</p>}
          </div>

          <div style={{ backgroundColor: '#2d2d2d', padding: '1rem', borderRadius: '4px' }}>
            <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem' }}>Step 3: Mint</h3>
            <button 
              onClick={handleMint} 
              style={!isApproveSuccess || !tokenUri || isMinting || isMintWaiting ? disabledButtonStyle : buttonStyle} 
              disabled={!isApproveSuccess || !tokenUri || isMinting || isMintWaiting}
            >
              {isMinting || isMintWaiting ? 'Minting...' : 'Mint NFT'}
            </button>
            {mintHash && <p style={{ fontSize: '0.9rem', color: '#aaa', wordBreak: 'break-all' }}>Tx: {mintHash}</p>}
            {isMintSuccess && <p style={{ color: '#4caf50', margin: '0.5rem 0 0 0' }}>NFT Minted Successfully!</p>}
          </div>
        </>
      )}
    </div>
  );
}
