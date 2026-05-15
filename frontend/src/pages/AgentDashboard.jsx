import { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function AgentDashboard() {
  const [agents, setAgents] = useState([]);
  const [agentName, setAgentName] = useState('');
  const [createStatus, setCreateStatus] = useState('');
  const [balances, setBalances] = useState({});
  const [mintForms, setMintForms] = useState({});
  const [mintStatuses, setMintStatuses] = useState({});

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    try {
      const res = await fetch(`${API_URL}/api/agents`);
      if (res.ok) {
        const data = await res.json();
        setAgents(Array.isArray(data) ? data : data.agents || []);
      }
    } catch (error) {
      console.error('Failed to fetch agents:', error);
    }
  };

  const handleCreateAgent = async () => {
    if (!agentName) return;
    setCreateStatus('Creating...');
    try {
      const res = await fetch(`${API_URL}/api/agents/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: agentName }),
      });
      const data = await res.json();
      if (res.ok) {
        setCreateStatus(`Success! Wallet ID: ${data.walletId}, Address: ${data.address}`);
        setAgentName('');
        fetchAgents();
      } else {
        setCreateStatus(`Error: ${data.message || 'Creation failed'}`);
      }
    } catch (error) {
      setCreateStatus(`Error: ${error.message}`);
    }
  };

  const handleCheckBalance = async (walletId) => {
    try {
      const res = await fetch(`${API_URL}/api/agents/${walletId}/balance`);
      if (res.ok) {
        const data = await res.json();
        setBalances(prev => ({ ...prev, [walletId]: data.balance || data.usdcBalance || '0 USDC' }));
      }
    } catch (error) {
      console.error('Failed to check balance:', error);
    }
  };

  const toggleMintForm = (walletId) => {
    setMintForms(prev => ({ ...prev, [walletId]: !prev[walletId] }));
  };

  const handleTriggerMint = async (walletId, e) => {
    e.preventDefault();
    const toAddress = e.target.elements.toAddress.value;
    const tokenUri = e.target.elements.tokenUri.value;

    setMintStatuses(prev => ({ ...prev, [walletId]: 'Minting...' }));
    
    try {
      const res = await fetch(`${API_URL}/api/nfts/mint`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ walletId, toAddress, tokenUri }),
      });
      const data = await res.json();
      
      if (res.ok) {
        setMintStatuses(prev => ({ ...prev, [walletId]: `Success! Tx: ${data.transactionId || data.txHash}` }));
      } else {
        setMintStatuses(prev => ({ ...prev, [walletId]: `Error: ${data.message || 'Mint failed'}` }));
      }
    } catch (error) {
      setMintStatuses(prev => ({ ...prev, [walletId]: `Error: ${error.message}` }));
    }
  };

  const containerStyle = { maxWidth: '1000px', margin: '0 auto', color: '#e0e0e0' };
  const cardStyle = { backgroundColor: '#1e1e1e', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem', border: '1px solid #333' };
  const inputStyle = { padding: '0.6rem', marginRight: '1rem', borderRadius: '4px', border: '1px solid #444', backgroundColor: '#2d2d2d', color: '#fff', width: '250px' };
  const buttonStyle = { padding: '0.6rem 1rem', backgroundColor: '#3b82f6', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' };
  const actionBtnStyle = { ...buttonStyle, padding: '0.4rem 0.8rem', fontSize: '0.9rem', marginRight: '0.5rem', backgroundColor: '#4f46e5' };
  const thStyle = { textAlign: 'left', padding: '1rem', borderBottom: '1px solid #444', backgroundColor: '#252525' };
  const tdStyle = { padding: '1rem', borderBottom: '1px solid #333' };

  return (
    <div style={containerStyle}>
      <h2 style={{ marginBottom: '1.5rem' }}>Agent Dashboard</h2>

      <div style={cardStyle}>
        <h3>Create Agent</h3>
        <div style={{ display: 'flex', alignItems: 'center', marginTop: '1rem' }}>
          <input 
            type="text" 
            placeholder="Agent Name" 
            value={agentName} 
            onChange={(e) => setAgentName(e.target.value)} 
            style={inputStyle}
          />
          <button onClick={handleCreateAgent} style={buttonStyle}>Create Agent</button>
        </div>
        {createStatus && <p style={{ marginTop: '1rem', color: createStatus.includes('Error') ? '#f44336' : '#4caf50' }}>{createStatus}</p>}
      </div>

      <div style={cardStyle}>
        <h3>My Agents</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
          <thead>
            <tr>
              <th style={thStyle}>Agent Name</th>
              <th style={thStyle}>Wallet Address</th>
              <th style={thStyle}>USDC Balance</th>
              <th style={thStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {agents.length === 0 ? (
              <tr><td colSpan="4" style={{ ...tdStyle, textAlign: 'center', color: '#aaa' }}>No agents found</td></tr>
            ) : agents.map((agent) => (
              <tr key={agent.walletId || agent.id}>
                <td style={tdStyle}>{agent.name}</td>
                <td style={tdStyle}><span style={{ fontFamily: 'monospace' }}>{agent.address}</span></td>
                <td style={tdStyle}>
                  {balances[agent.walletId || agent.id] !== undefined 
                    ? balances[agent.walletId || agent.id] 
                    : '?'}
                </td>
                <td style={tdStyle}>
                  <button onClick={() => handleCheckBalance(agent.walletId || agent.id)} style={actionBtnStyle}>
                    Check Balance
                  </button>
                  <button onClick={() => toggleMintForm(agent.walletId || agent.id)} style={{ ...actionBtnStyle, backgroundColor: '#10b981' }}>
                    Trigger Mint
                  </button>
                  
                  {mintForms[agent.walletId || agent.id] && (
                    <form onSubmit={(e) => handleTriggerMint(agent.walletId || agent.id, e)} style={{ marginTop: '1rem', backgroundColor: '#252525', padding: '1rem', borderRadius: '4px' }}>
                      <input name="toAddress" placeholder="To Address" required style={{ ...inputStyle, width: '100%', marginBottom: '0.5rem', boxSizing: 'border-box' }} />
                      <input name="tokenUri" placeholder="Token URI" required style={{ ...inputStyle, width: '100%', marginBottom: '0.5rem', boxSizing: 'border-box' }} />
                      <button type="submit" style={{ ...buttonStyle, width: '100%' }}>Submit Mint</button>
                    </form>
                  )}
                  {mintStatuses[agent.walletId || agent.id] && (
                    <p style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: mintStatuses[agent.walletId || agent.id].includes('Error') ? '#f44336' : '#4caf50' }}>
                      {mintStatuses[agent.walletId || agent.id]}
                    </p>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
