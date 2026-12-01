import { useState } from "react";
import {
  BrowserProvider,
  Contract,
  keccak256,
  toUtf8Bytes,
} from "ethers";

import certificateArtifact from "./CertificateRegistry.json";
import {
  CONTRACT_ADDRESS,
  LOCAL_CHAIN_ID,
  LOCAL_RPC_URL,
} from "./contractConfig";

import "./App.css";

const ABI = certificateArtifact.abi;

function App() {
  const [account, setAccount] = useState("");
  const [contract, setContract] = useState(null);

  const [certificateId, setCertificateId] = useState("");
  const [documentText, setDocumentText] = useState("");

  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Generate a blockchain-compatible hash
  const generateHash = (value) => {
    return keccak256(toUtf8Bytes(value.trim()));
  };

  // Connect MetaMask
  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        setMessage("Please install MetaMask.");
        return;
      }

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      try {
        await window.ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: LOCAL_CHAIN_ID }],
        });
      } catch (switchError) {
        if (switchError.code === 4902) {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: LOCAL_CHAIN_ID,
                chainName: "Hardhat Local",
                rpcUrls: [LOCAL_RPC_URL],
                nativeCurrency: {
                  name: "Ether",
                  symbol: "ETH",
                  decimals: 18,
                },
              },
            ],
          });
        } else {
          throw switchError;
        }
      }

      const provider = new BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      const smartContract = new Contract(
        CONTRACT_ADDRESS,
        ABI,
        signer
      );

      setAccount(accounts[0]);
      setContract(smartContract);
      setMessage("Wallet connected successfully!");
    } catch (error) {
      setMessage(error.shortMessage || error.message);
    }
  };

  // Issue certificate
  const issueCertificate = async () => {
    if (!contract) {
      setMessage("Connect your wallet first.");
      return;
    }

    if (!certificateId.trim() || !documentText.trim()) {
      setMessage("Enter both certificate ID and document fingerprint.");
      return;
    }

    try {
      setLoading(true);
      setMessage("Waiting for transaction approval...");

      const idHash = generateHash(certificateId);
      const docHash = generateHash(documentText);

      const tx = await contract.issue(idHash, docHash);

      setMessage("Transaction submitted. Waiting for confirmation...");

      await tx.wait();

      setMessage("Certificate issued successfully!");
    } catch (error) {
      setMessage(error.shortMessage || error.reason || error.message);
    } finally {
      setLoading(false);
    }
  };

  // Verify certificate
  const verifyCertificate = async () => {
    if (!contract) {
      setMessage("Connect your wallet first.");
      return;
    }

    if (!certificateId.trim() || !documentText.trim()) {
      setMessage("Enter both certificate ID and document fingerprint.");
      return;
    }

    try {
      setLoading(true);

      const idHash = generateHash(certificateId);
      const docHash = generateHash(documentText);

      const response = await contract.verify(idHash, docHash);

      setResult({
        valid: response[0],
        issuer: response[1],
        issuedAt: Number(response[2]),
        revoked: response[3],
      });

      setMessage("Verification completed.");
    } catch (error) {
      setMessage(error.shortMessage || error.message);
    } finally {
      setLoading(false);
    }
  };

  // Revoke certificate
  const revokeCertificate = async () => {
    if (!contract) {
      setMessage("Connect your wallet first.");
      return;
    }

    if (!certificateId.trim()) {
      setMessage("Enter the certificate ID.");
      return;
    }

    try {
      setLoading(true);

      const idHash = generateHash(certificateId);

      const tx = await contract.revoke(idHash);

      setMessage("Revocation transaction submitted...");

      await tx.wait();

      setMessage("Certificate revoked successfully!");
      setResult(null);
    } catch (error) {
      setMessage(error.shortMessage || error.reason || error.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return "Not available";

    return new Date(timestamp * 1000).toLocaleString();
  };

  return (
    <div className="app">

      <header className="navbar">
        <h2>CertiChain</h2>

        <button onClick={connectWallet} className="connect-btn">
          {account
            ? `${account.slice(0, 6)}...${account.slice(-4)}`
            : "Connect Wallet"}
        </button>
      </header>

      <main className="container">

        <section className="hero">
          <p className="tagline">BLOCKCHAIN POWERED CREDENTIALS</p>

          <h1>Certificate Verification System</h1>

          <p>
            Issue, verify and manage digital certificates securely
            using blockchain technology.
          </p>
        </section>

        <section className="cards">

          <div className="card">
            <h2>Issue Certificate</h2>

            <p>
              Register a new certificate on the blockchain.
            </p>

            <input
              type="text"
              placeholder="Certificate ID"
              value={certificateId}
              onChange={(e) => setCertificateId(e.target.value)}
            />

            <input
              type="text"
              placeholder="Document fingerprint"
              value={documentText}
              onChange={(e) => setDocumentText(e.target.value)}
            />

            <button
              onClick={issueCertificate}
              disabled={loading}
            >
              Issue Certificate
            </button>
          </div>

          <div className="card">
            <h2>Verify Certificate</h2>

            <p>
              Check whether a certificate is authentic.
            </p>

            <input
              type="text"
              placeholder="Certificate ID"
              value={certificateId}
              onChange={(e) => setCertificateId(e.target.value)}
            />

            <input
              type="text"
              placeholder="Document fingerprint"
              value={documentText}
              onChange={(e) => setDocumentText(e.target.value)}
            />

            <button
              onClick={verifyCertificate}
              disabled={loading}
            >
              Verify Certificate
            </button>
          </div>

          <div className="card">
            <h2>Revoke Certificate</h2>

            <p>
              Revoke a previously issued certificate.
            </p>

            <input
              type="text"
              placeholder="Certificate ID"
              value={certificateId}
              onChange={(e) => setCertificateId(e.target.value)}
            />

            <button
              className="revoke-btn"
              onClick={revokeCertificate}
              disabled={loading}
            >
              Revoke Certificate
            </button>
          </div>

        </section>

        {message && (
          <div className="message">
            {message}
          </div>
        )}

        {result && (
          <section className="result">

            <h2>Verification Result</h2>

            <h3 className={result.valid ? "valid" : "invalid"}>
              {result.valid
                ? "VALID CERTIFICATE"
                : "INVALID CERTIFICATE"}
            </h3>

            <p>
              <strong>Issuer:</strong> {result.issuer}
            </p>

            <p>
              <strong>Issued At:</strong>{" "}
              {formatDate(result.issuedAt)}
            </p>

            <p>
              <strong>Revoked:</strong>{" "}
              {result.revoked ? "Yes" : "No"}
            </p>

          </section>
        )}

        <footer>
          <p>CertiChain | Powered by Ethereum Blockchain</p>
        </footer>

      </main>
    </div>
  );
}

export default App;