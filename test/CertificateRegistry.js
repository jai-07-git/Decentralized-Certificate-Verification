const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CertificateRegistry", function () {
  async function setup() {
    const [owner, issuer, stranger] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("CertificateRegistry");
    const registry = await Factory.deploy();
    await registry.waitForDeployment();
    await registry.setIssuer(issuer.address, true);
    return { registry, owner, issuer, stranger };
  }

  it("allows an approved issuer to issue and verify a certificate", async function () {
    const { registry, issuer } = await setup();
    const id = ethers.keccak256(ethers.toUtf8Bytes("CERT-2026-001"));
    const hash = ethers.keccak256(ethers.toUtf8Bytes("sample-document"));
    await registry.connect(issuer).issue(id, hash);
    const result = await registry.verify(id, hash);
    expect(result[0]).to.equal(true);
    expect(result[1]).to.equal(issuer.address);
    expect(result[3]).to.equal(false);
  });

  it("rejects unapproved issuers", async function () {
    const { registry, stranger } = await setup();
    const id = ethers.keccak256(ethers.toUtf8Bytes("CERT-002"));
    const hash = ethers.keccak256(ethers.toUtf8Bytes("doc"));
    await expect(registry.connect(stranger).issue(id, hash))
      .to.be.revertedWith("Not an approved issuer");
  });

  it("detects a changed document hash", async function () {
    const { registry, issuer } = await setup();
    const id = ethers.keccak256(ethers.toUtf8Bytes("CERT-003"));
    const hash = ethers.keccak256(ethers.toUtf8Bytes("original"));
    const changed = ethers.keccak256(ethers.toUtf8Bytes("changed"));
    await registry.connect(issuer).issue(id, hash);
    expect((await registry.verify(id, changed))[0]).to.equal(false);
  });

  it("allows the issuing institution to revoke a certificate", async function () {
    const { registry, issuer } = await setup();
    const id = ethers.keccak256(ethers.toUtf8Bytes("CERT-004"));
    const hash = ethers.keccak256(ethers.toUtf8Bytes("doc"));
    await registry.connect(issuer).issue(id, hash);
    await registry.connect(issuer).revoke(id);
    expect((await registry.verify(id, hash))[0]).to.equal(false);
    expect((await registry.verify(id, hash))[3]).to.equal(true);
  });
});
