// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title SecureVote Ledger
 * @dev Implements an immutable, append-only voting ledger where citizens 
 * correspond to auto-generated wallets managed by the secure biometric backend.
 */
contract VotingLedger {

    // Store a public record of all votes
    struct VoteRecord {
      address voterPublicKey;
      string electionId;
      string positionId;
      string candidateId;
      uint256 timestamp;
    }

    VoteRecord[] public publicLedger;

    // Events for DApps / Listeners
    event VoteCasted(address indexed voter, string electionId, string positionId, string candidateId, uint256 timestamp);

    // Prevent double voting natively on-chain
    // Mapping: electionId => positionId => voterPublicKey => has_voted
    mapping(string => mapping(string => mapping(address => bool))) public hasVoted;

    /**
     * @dev Cast a vote on the blockchain.
     * @param _electionId The unique UUID of the election.
     * @param _positionId The unique UUID of the position (e.g. President).
     * @param _candidateId The unique UUID of the candidate.
     */
    function recordVote(string memory _electionId, string memory _positionId, string memory _candidateId) public {
        address voter = msg.sender;

        // Security check: only one vote per position in an election
        require(!hasVoted[_electionId][_positionId][voter], "Voter has already cast a ballot for this position.");

        // Record locally
        hasVoted[_electionId][_positionId][voter] = true;

        // Append to the immutable ledger
        VoteRecord memory newVote = VoteRecord({
            voterPublicKey: voter,
            electionId: _electionId,
            positionId: _positionId,
            candidateId: _candidateId,
            timestamp: block.timestamp
        });

        publicLedger.push(newVote);

        // Emit an immutable log event to the EVM
        emit VoteCasted(voter, _electionId, _positionId, _candidateId, block.timestamp);
    }

    /**
     * @dev Audit function to get total votes cast across all elections.
     */
    function getTotalLedgerEntries() public view returns (uint256) {
        return publicLedger.length;
    }
}
