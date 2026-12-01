<<<<<<< HEAD
# Decentralized Certificate Verification

A learning-focused Ethereum DApp contract that lets approved institutions issue, verify, and revoke certificate fingerprints.

## Important privacy design
Do **not** put names, dates of birth, grades, PDFs, or other personal data on-chain. This contract stores only a `bytes32` document hash and certificate identifier. For a real deployment, obtain consent and use a carefully designed off-chain document-storage and access-control system.

## Requirements
- Node.js LTS and npm
- Git
- MetaMask only if you later add a browser frontend

## Run locally
```bash
npm install
npx hardhat compile
npx hardhat test
```

Start a local chain in terminal 1:
```bash
npx hardhat node
```
Deploy in terminal 2:
```bash
npm run deploy:local
```

## Hashing example
Use a deterministic hash of the document bytes in your application. Never hash a document after converting it through a text editor or image re-encoding step, because the bytes may change.
```js
const { ethers } = require("ethers");
const fs = require("fs");
const bytes = fs.readFileSync("sample-certificate.pdf");
const documentHash = ethers.keccak256(bytes);
const certificateId = ethers.keccak256(ethers.toUtf8Bytes("CERT-2026-001"));
console.log({ certificateId, documentHash });
```

## Contract workflow
1. Contract deployer is the initial owner and issuer.
2. Owner approves an institution wallet with `setIssuer(address, true)`.
3. Approved issuer calls `issue(certificateId, documentHash)`.
4. Verifier calls `verify(certificateId, documentHash)`.
5. Issuer or owner can revoke a certificate.

## Before production
This is an educational prototype, not an audited credential system. Add a frontend, wallet connection, issuer governance, stronger identity verification, rate limiting, privacy review, and independent smart-contract audit before real use.
=======
# Decentralized-Certificate-Verification
blockchain project
>>>>>>> 1cf3ebf891aae144c369f4e93f9b36fb75dd106b
