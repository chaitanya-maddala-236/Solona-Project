import { useState, useEffect, useCallback } from 'react'
import idl from "./idl/idl.json";
import { Connection, PublicKey } from "@solana/web3.js";
import * as anchor from "@coral-xyz/anchor";
import InitializeTreasury from './components/InitializeTreasury';
import BuyTokens from './components/BuyTokens';
import RegisterVoter from './components/RegisterVoter';
import RegisterProposal from './components/RegisterProposal';
import Vote from './components/Vote';
import PickWinner from './components/PickWinner';
import WithdrawSol from './components/WithdrawSol';
import CloseProposal from './components/CloseProposal';
import CloseVoter from './components/CloseVoter';
import TokenBalance from './components/TokenBalance';
import VoterInfo from './components/VoterInfo';
import ProposalInfo from './components/ProposalInfo';
import AllProposals from './components/AllProposals';
import TreasuryInfo from './components/TreasuryInfo';

import './App.css'

const programID = new PublicKey("GDBsWYr5VuhAADd9NwvDu7Q2Ri35qWaaenVVwYy81JdC");
const idlWithAddress = { ...idl, address: programID.toBase58() };

// Network configuration - switch between local and devnet
// Local: "http://127.0.0.1:8899"
// Devnet: "https://api.devnet.solana.com"

const network = "http://127.0.0.1:8899";
const connection = new Connection(network, "processed");

function App() {
  const [loading, setLoading] = useState(false);
  const [walletAddress, setWalletAddress] = useState(null);
  const [error, setError] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [currentPage, setCurrentPage] = useState('user'); // 'user' or 'admin'

  // Toast notification helpers
  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  }, []);

  // getProvider function - returns an Anchor provider using Phantom wallet
  const getProvider = useCallback(() => {
    if (!window.solana) {
      throw new Error("Phantom wallet not found! Please install it from phantom.app");
    }
    const provider = new anchor.AnchorProvider(connection, window.solana, {
      preflightCommitment: "processed",
    });
    anchor.setProvider(provider);
    return provider;
  }, []);

  // Connect Wallet
  const connectWallet = async () => {
    if (!window.solana) {
      setError("Phantom wallet not found! Please install it from phantom.app");
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const response = await window.solana.connect();
      setWalletAddress(response.publicKey.toString());
      addToast('Wallet connected successfully!', 'success');
    } catch (err) {
      console.error("Error connecting wallet:", err);
      setError(err.message || "Failed to connect wallet");
    } finally {
      setLoading(false);
    }
  };

  // Disconnect Wallet
  const disconnectWallet = async () => {
    try {
      if (window.solana) {
        await window.solana.disconnect();
      }
      setWalletAddress(null);
      addToast('Wallet disconnected', 'info');
    } catch (err) {
      console.error("Error disconnecting wallet:", err);
    }
  };

  // Auto-connect if wallet was previously connected
  useEffect(() => {
    if (window.solana?.isConnected) {
      window.solana.connect({ onlyIfTrusted: true })
        .then(resp => setWalletAddress(resp.publicKey.toString()))
        .catch(() => {});
    }
  }, []);

  const shortenAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 4)}...${address.slice(-4)}`;
  };

  return (
    <div className="app-container">
      {/* Toast Notifications */}
      <div className="toast-container">
        {toasts.map(toast => (
          <div key={toast.id} className={`toast toast-${toast.type}`}>
            {toast.type === 'success' && '✅ '}
            {toast.type === 'error' && '❌ '}
            {toast.type === 'info' && 'ℹ️ '}
            {toast.message}
          </div>
        ))}
      </div>

      {/* Header */}
      <header className="header">
        <div className="header-content">
          <h1 className="app-title">Solana Voting dApp</h1>
          <div className="wallet-section">
            {walletAddress ? (
              <>
                <span className="wallet-address" title={walletAddress}>
                  🟢 {shortenAddress(walletAddress)}
                </span>
                <button
                  className="connect-btn disconnect-btn"
                  onClick={disconnectWallet}
                >
                  Disconnect
                </button>
              </>
            ) : (
              <button
                className="connect-btn"
                onClick={connectWallet}
                disabled={loading}
              >
                {loading ? 'Connecting...' : 'Connect Wallet'}
              </button>
            )}
          </div>
        </div>
        {error && <p className="status-message error">{error}</p>}
      </header>

      {/* Wallet Not Connected Hero */}
      {!walletAddress && (
        <div className="hero-section">
          <div className="hero-content">
            <div className="hero-icon">🗳️</div>
            <h2 className="hero-title">Decentralized Voting on Solana</h2>
            <p className="hero-description">
              Create proposals, cast votes with your tokens, and participate in on-chain governance.
              Connect your Phantom wallet to get started.
            </p>
            <div className="hero-steps">
              <div className="hero-step">
                <span className="step-number">1</span>
                <span>Install <a href="https://phantom.app" target="_blank" rel="noopener noreferrer">Phantom Wallet</a></span>
              </div>
              <div className="hero-step">
                <span className="step-number">2</span>
                <span>Click <strong>Connect Wallet</strong> above</span>
              </div>
              <div className="hero-step">
                <span className="step-number">3</span>
                <span>Buy tokens &amp; participate in proposals</span>
              </div>
            </div>
            <button className="connect-btn hero-connect-btn" onClick={connectWallet} disabled={loading}>
              {loading ? 'Connecting...' : '🔗 Connect Phantom Wallet'}
            </button>
          </div>
        </div>
      )}

      {/* Navigation Tabs (only when connected) */}
      {walletAddress && (
        <nav className="page-nav">
          <button
            className={`nav-tab ${currentPage === 'user' ? 'active' : ''}`}
            onClick={() => setCurrentPage('user')}
          >
            🗳️ Voting
          </button>
          <button
            className={`nav-tab ${currentPage === 'admin' ? 'active' : ''}`}
            onClick={() => setCurrentPage('admin')}
          >
            ⚙️ Admin
          </button>
        </nav>
      )}

      {/* Main Content (only when connected) */}
      {walletAddress && (
        <main className="main-content">
          {currentPage === 'user' ? (
            <>
              {/* All Proposals Section - First */}
              <section className="section">
                <h2 className="section-title proposals">All Proposals</h2>
                <div className="cards-grid">
                  <AllProposals walletAddress={walletAddress} idlWithAddress={idlWithAddress} getProvider={getProvider} />
                </div>
              </section>

              {/* Tokens Section */}
              <section className="section">
                <h2 className="section-title tokens">Tokens</h2>
                <div className="cards-grid">
                  <TokenBalance walletAddress={walletAddress} idlWithAddress={idlWithAddress} getProvider={getProvider} connection={connection} />
                  <BuyTokens walletAddress={walletAddress} idlWithAddress={idlWithAddress} getProvider={getProvider} connection={connection} />
                </div>
              </section>

              {/* Voter Section */}
              <section className="section">
                <h2 className="section-title voter">Voter Management</h2>
                <div className="cards-grid">
                  <VoterInfo walletAddress={walletAddress} idlWithAddress={idlWithAddress} getProvider={getProvider} />
                  <RegisterVoter walletAddress={walletAddress} idlWithAddress={idlWithAddress} getProvider={getProvider} />
                  <CloseVoter walletAddress={walletAddress} idlWithAddress={idlWithAddress} getProvider={getProvider} />
                </div>
              </section>

              {/* Proposal Actions Section */}
              <section className="section">
                <h2 className="section-title proposals">Proposal Actions</h2>
                <div className="cards-grid">
                  <RegisterProposal walletAddress={walletAddress} idlWithAddress={idlWithAddress} getProvider={getProvider} />
                  <ProposalInfo walletAddress={walletAddress} idlWithAddress={idlWithAddress} getProvider={getProvider} />
                  <Vote walletAddress={walletAddress} idlWithAddress={idlWithAddress} getProvider={getProvider} />
                  <PickWinner walletAddress={walletAddress} idlWithAddress={idlWithAddress} getProvider={getProvider} />
                  <CloseProposal walletAddress={walletAddress} idlWithAddress={idlWithAddress} getProvider={getProvider} />
                </div>
              </section>
            </>
          ) : (
            <>
              {/* Admin Page */}
              <section className="section">
                <h2 className="section-title admin">Admin Controls</h2>
                <p className="section-description">
                  Initialize and manage the treasury. Only the authority can perform these actions.
                </p>
                <div className="cards-grid">
                  <InitializeTreasury walletAddress={walletAddress} idlWithAddress={idlWithAddress} getProvider={getProvider} />
                  <WithdrawSol walletAddress={walletAddress} idlWithAddress={idlWithAddress} getProvider={getProvider} />
                </div>
              </section>

              {/* Treasury Details on Admin Page */}
              <section className="section">
                <h2 className="section-title treasury">Treasury Details</h2>
                <div className="cards-grid">
                  <TreasuryInfo walletAddress={walletAddress} idlWithAddress={idlWithAddress} getProvider={getProvider} />
                </div>
              </section>
            </>
          )}
        </main>
      )}

      {/* Footer */}
      <footer className="footer">
        <p>Solana Voting dApp &mdash; Built with <a href="https://www.anchor-lang.com/" target="_blank" rel="noopener noreferrer">Anchor</a> &amp; <a href="https://react.dev" target="_blank" rel="noopener noreferrer">React</a></p>
      </footer>
    </div>
  )
}

export default App
