import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { useAccount } from 'wagmi';
import MintPage from './pages/MintPage';
import AgentDashboard from './pages/AgentDashboard';

function App() {
  const { address, isConnected } = useAccount();

  const navStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 2rem',
    backgroundColor: '#1a1a1a',
    color: '#fff',
    borderBottom: '1px solid #333'
  };

  const linkStyle = {
    color: '#fff',
    textDecoration: 'none',
    marginRight: '1.5rem',
    fontWeight: 'bold'
  };

  const statusStyle = {
    backgroundColor: isConnected ? '#4caf50' : '#f44336',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    fontSize: '0.9rem'
  };

  return (
    <Router>
      <div style={{ fontFamily: 'Arial, sans-serif', minHeight: '100vh', backgroundColor: '#121212', color: '#e0e0e0', margin: 0, padding: 0 }}>
        <nav style={navStyle}>
          <div>
            <Link to="/" style={linkStyle}>Home</Link>
            <Link to="/mint" style={linkStyle}>Mint NFT</Link>
            <Link to="/agents" style={linkStyle}>Agent Dashboard</Link>
          </div>
          <div style={statusStyle}>
            {isConnected ? `Connected: ${address.slice(0, 6)}...${address.slice(-4)}` : 'Not connected'}
          </div>
        </nav>

        <div style={{ padding: '2rem' }}>
          <Routes>
            <Route path="/" element={
              <div style={{ textAlign: 'center', marginTop: '4rem' }}>
                <h1 style={{ fontSize: '3rem', color: '#fff', marginBottom: '1rem' }}>Arc NFT Marketplace for Agents</h1>
                <p style={{ fontSize: '1.2rem', color: '#aaa' }}>Mint and manage your NFTs efficiently.</p>
              </div>
            } />
            <Route path="/mint" element={<MintPage />} />
            <Route path="/agents" element={<AgentDashboard />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
