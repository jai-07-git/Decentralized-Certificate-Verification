// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract CertificateRegistry {

    address public owner;
    mapping(address => bool) public issuers;

    struct Certificate {
        bytes32 documentHash;
        address issuer;
        uint64 issuedAt;
        bool revoked;
    }

    mapping(bytes32 => Certificate) private certificates;

    event IssuerUpdated(address indexed issuer, bool approved);

    event CertificateIssued(
        bytes32 indexed certificateId,
        bytes32 documentHash,
        address indexed issuer
    );

    event CertificateRevoked(
        bytes32 indexed certificateId,
        address indexed issuer
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    modifier onlyIssuer() {
        require(issuers[msg.sender], "Not an approved issuer");
        _;
    }

    constructor() {
        owner = msg.sender;
        issuers[msg.sender] = true;
        emit IssuerUpdated(msg.sender, true);
    }

    function setIssuer(address issuer, bool approved)
        external
        onlyOwner
    {
        require(issuer != address(0), "Invalid issuer");
        issuers[issuer] = approved;

        emit IssuerUpdated(issuer, approved);
    }

    function issue(
        bytes32 certificateId,
        bytes32 documentHash
    )
        external
        onlyIssuer
    {
        require(certificateId != bytes32(0), "Empty certificate ID");
        require(documentHash != bytes32(0), "Empty document hash");

        require(
            certificates[certificateId].issuedAt == 0,
            "Certificate ID already used"
        );

        certificates[certificateId] = Certificate({
            documentHash: documentHash,
            issuer: msg.sender,
            issuedAt: uint64(block.timestamp),
            revoked: false
        });

        emit CertificateIssued(
            certificateId,
            documentHash,
            msg.sender
        );
    }

    function revoke(bytes32 certificateId) external {

        Certificate storage cert = certificates[certificateId];

        require(cert.issuedAt != 0, "Certificate not found");

        require(
            msg.sender == cert.issuer || msg.sender == owner,
            "Not authorized"
        );

        require(!cert.revoked, "Already revoked");

        cert.revoked = true;

        emit CertificateRevoked(certificateId, msg.sender);
    }

    function verify(
        bytes32 certificateId,
        bytes32 documentHash
    )
        external
        view
        returns (
            bool valid,
            address issuer,
            uint64 issuedAt,
            bool revoked
        )
    {
        Certificate storage cert = certificates[certificateId];

        bool exists = cert.issuedAt != 0;

        valid = exists &&
                !cert.revoked &&
                cert.documentHash == documentHash;

        return (
            valid,
            cert.issuer,
            cert.issuedAt,
            cert.revoked
        );
    }
}