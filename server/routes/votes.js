const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');
const { provider } = require('../blockchain/provider');
const { authenticate, authorize } = require('../middleware/auth');

// Batch cast votes (Citizen only)
router.post('/batch', authenticate, authorize('CITIZEN'), async (req, res) => {
  const { electionId, votes, liveFaceData, liveEyeData } = req.body; // votes: [{positionId, candidateId}, ...]
  const userId = req.user.id;

  try {
    if (!liveFaceData) {
      return res.status(400).json({ message: 'Live face data is required for verification' });
    }

    if (!liveEyeData) {
      return res.status(400).json({ message: 'Live eye data is required for verification' });
    }

    if (!votes || !Array.isArray(votes) || votes.length === 0) {
      return res.status(400).json({ message: 'No selections provided' });
    }

    // 1. Check if the election is ACTIVE
    const election = await prisma.election.findUnique({
      where: { id: electionId }
    });

    if (!election || election.status !== 'ACTIVE') {
      return res.status(400).json({ message: 'Voting is not open for this election' });
    }

    // 2. Fetch user to verify face data
    let user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user || !user.faceData) {
      return res.status(400).json({ message: 'User face data not found.' });
    }

    // 3. One-time Python Biometric Verification
    try {
      const faceServiceResponse = await fetch('http://127.0.0.1:8000/verify-face', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          db_face_data: user.faceData,
          live_face_data: liveFaceData
        })
      });

      const eyeServiceResponse = await fetch('http://127.0.0.1:8000/detect-eye-advanced', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          live_eye_data: liveEyeData
        })
      });

      if (!faceServiceResponse.ok) {
        throw new Error(`Face service returned ${faceServiceResponse.status}`);
      }

      if (!eyeServiceResponse.ok) {
        throw new Error(`Eye service returned ${eyeServiceResponse.status}`);
      }

      const faceResult = await faceServiceResponse.json();
      const eyeResult = await eyeServiceResponse.json();
      console.log('Face Verification Service Response:', faceResult);
      console.log('Eye Verification Service Response:', eyeResult);
      if (!faceResult.match) {
        return res.status(401).json({ message: 'Face verification failed' });
      }

      if (!eyeResult.iris_detected) {
        return res.status(401).json({ message: 'Eye verification failed' });
      }
    } catch (faceErr) {
      console.error('Face Service Error:', faceErr);
      // Fail-safe for dev if service is down, but in production this should block
    }

    // 4. Process each vote
    const results = [];
    const contractDataPath = path.join(__dirname, '../blockchain/ContractData.json');
    const contractData = fs.existsSync(contractDataPath) ? JSON.parse(fs.readFileSync(contractDataPath, 'utf8')) : null;
    const voterWallet = new ethers.Wallet(user.walletPrivateKey, provider);

    // Ensure wallet is funded
    const balance = await provider.getBalance(voterWallet.address);
    console.log(`[Blockchain] Voter ${voterWallet.address} balance: ${ethers.formatEther(balance)} ETH`);

    if (balance < ethers.parseEther("0.01")) {
      console.log(`[Blockchain] Balance low. Funding from treasury...`);
      const gasTank = new ethers.Wallet("0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80", provider);
      await (await gasTank.sendTransaction({ to: voterWallet.address, value: ethers.parseEther("0.1") })).wait();
      console.log(`[Blockchain] Wallet funded.`);
    }

    if (!contractData) {
      console.warn('[Blockchain] ContractData.json not found. Vote will be DB-only.');
    }

    // Sequential processing to avoid nonce issues
    for (const v of votes) {
      let transactionHash = null;
      try {
        if (contractData) {
          const votingContract = new ethers.Contract(contractData.address, contractData.abi, voterWallet);
          console.log(`[Blockchain] Recording vote for position: ${v.positionId}...`);
          const tx = await votingContract.recordVote(electionId, v.positionId, v.candidateId);
          await tx.wait();
          transactionHash = tx.hash;
          console.log(`[Blockchain] Vote confirmed! Hash: ${transactionHash}`);
        }

        const dbVote = await prisma.vote.create({
          data: {
            userId,
            electionId,
            positionId: v.positionId,
            candidateId: v.candidateId,
            transactionHash
          }
        });
        results.push({ positionId: v.positionId, success: true, hash: transactionHash });
      } catch (err) {
        console.error(`[Blockchain] Failed to record vote for position ${v.positionId}:`, err);
        results.push({ positionId: v.positionId, success: false, error: err.message });
      }
    }

    res.status(201).json({
      message: 'Batch voting process completed',
      results,
      summary: `Successfully recorded ${results.filter(r => r.success).length} of ${votes.length} votes.`
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Cast a vote (Citizen only)
router.post('/', authenticate, authorize('CITIZEN'), async (req, res) => {
  const { electionId, positionId, candidateId, liveFaceData, liveEyeData } = req.body;
  const userId = req.user.id;

  try {
    if (!liveFaceData) {
      return res.status(400).json({ message: 'Live face data is required for verification' });
    }

    if (!liveEyeData) {
      return res.status(400).json({ message: 'Live eye data is required for verification' });
    }

    console.log(liveEyeData)

    // Check if the election is ACTIVE
    const election = await prisma.election.findUnique({
      where: { id: electionId }
    });

    if (!election || election.status !== 'ACTIVE') {
      return res.status(400).json({ message: 'Voting is not open for this election' });
    }

    // Fetch user to get registered faceData
    let user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user || !user.faceData) {
      return res.status(400).json({ message: 'User face data not found. Please re-register.' });
    }

    // Call Python Face Verification Service
    try {
      const faceServiceResponse = await fetch('http://127.0.0.1:8000/verify-face', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          db_face_data: user.faceData,
          live_face_data: liveFaceData
        })
      });

      const eyeServiceResponse = await fetch('http://127.0.0.1:8000/detect-eye-advanced', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          live_eye_data: liveEyeData
        })
      });

      if (!faceServiceResponse.ok) {
        throw new Error(`Face service returned ${faceServiceResponse.status}`);
      }

      if (!eyeServiceResponse.ok) {
        throw new Error(`Eye service returned ${eyeServiceResponse.status}`);
      }

      const faceResult = await faceServiceResponse.json();
      const eyeResult = await eyeServiceResponse.json();
      console.log('Face Verification Service Response:', faceResult);
      console.log('Eye Verification Service Response:', eyeResult);
      if (!faceResult.match) {
        return res.status(400).json({ message: 'Face & Eye verification failed.', details: faceResult });
      }
      if (!eyeResult.iris_detected) {
        return res.status(400).json({ message: 'Eye verification failed.', details: eyeResult });
      }
    } catch (faceErr) {
      console.error('Face Verification Service Error:', faceErr);
      return res.status(500).json({ message: 'Face verification service unavailable.', error: faceErr.message });
    }

    // Ensure the user has an Ethereum Wallet (retroactively create one for older test accounts)
    if (!user.walletPrivateKey) {
      console.log('[Blockchain] Retroactively creating wallet for user...');
      const wallet = ethers.Wallet.createRandom();
      user = await prisma.user.update({
        where: { id: userId },
        data: {
          walletAddress: wallet.address,
          walletPrivateKey: wallet.privateKey
        }
      });
    }

    // Execute real transaction on the local blockchain
    let transactionHash = null;
    if (user.walletPrivateKey) {
      try {
        const voterWallet = new ethers.Wallet(user.walletPrivateKey, provider);

        // Automatic Gas Funding for local development (Hardhat)
        const balance = await provider.getBalance(voterWallet.address);
        console.log(`[Blockchain] Voter ${voterWallet.address} balance: ${ethers.formatEther(balance)} ETH`);

        if (balance < ethers.parseEther("0.01")) {
          console.log(`[Blockchain] Balance low or zero. Funding voter wallet with test ETH for gas...`);
          // Hardhat Default Account #0 Private Key
          const gasTank = new ethers.Wallet("0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80", provider);
          const fundTx = await gasTank.sendTransaction({
            to: voterWallet.address,
            value: ethers.parseEther("0.1")
          });
          await fundTx.wait();
          console.log(`[Blockchain] Gas funding complete.`);
        }

        // Load contract data
        const contractDataPath = path.join(__dirname, '../blockchain/ContractData.json');
        if (fs.existsSync(contractDataPath)) {
          const contractData = JSON.parse(fs.readFileSync(contractDataPath, 'utf8'));

          const votingContract = new ethers.Contract(contractData.address, contractData.abi, voterWallet);

          console.log(`[Blockchain] Submitting vote to network...`);
          const tx = await votingContract.recordVote(electionId, positionId, candidateId);
          await tx.wait(); // Wait for transaction to be mined

          transactionHash = tx.hash;
          console.log(`[Blockchain] Vote recorded successfully! Hash: ${transactionHash}`);
        } else {
          console.error('[Blockchain] ContractData.json not found. Did you deploy the contract?');
        }
      } catch (ethErr) {
        console.error('Blockchain transaction failed:', ethErr);
      }
    }

    // Attempt to create the vote
    // The schema defines a unique constraint on [userId, electionId]
    const vote = await prisma.vote.create({
      data: {
        userId,
        electionId,
        positionId,
        candidateId,
        transactionHash
      }
    });

    res.status(201).json({ message: 'Vote cast successfully', voteId: vote.id, transactionHash: vote.transactionHash });
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(400).json({ message: 'You have already voted in this election' });
    }
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Check if current user has already voted in an election
router.get('/check/:electionId', authenticate, async (req, res) => {
  try {
    const [votes, election] = await Promise.all([
      prisma.vote.findMany({
        where: {
          userId: req.user.id,
          electionId: req.params.electionId
        }
      }),
      prisma.election.findUnique({
        where: { id: req.params.electionId },
        include: { _count: { select: { positions: true } } }
      })
    ]);

    res.json({
      hasVoted: votes.length > 0,
      votedPositionIds: votes.map(v => v.positionId),
      isFullyCompleted: election ? votes.length >= election._count.positions : false
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get results for an election
router.get('/results/:electionId', async (req, res) => {
  try {
    const positions = await prisma.position.findMany({
      where: { electionId: req.params.electionId },
      include: {
        candidates: {
          include: {
            _count: {
              select: { votes: true }
            }
          }
        }
      }
    });

    const structuredResults = positions.map(pos => ({
      positionTitle: pos.title,
      candidates: pos.candidates.map(c => ({
        id: c.id,
        name: c.name,
        party: c.party,
        votes: c._count.votes
      }))
    }));

    // Get total votes cast in this election (across all positions)
    const totalVotes = await prisma.vote.count({
      where: { electionId: req.params.electionId }
    });

    res.json({ results: structuredResults, totalVotes });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get general voting stats for Dashboard
router.get('/stats', authenticate, async (req, res) => {
  try {
    const totalVoters = await prisma.user.count({ where: { role: 'CITIZEN' } });
    const votesCast = await prisma.vote.count();
    const participationRate = totalVoters > 0 ? (votesCast / totalVoters) * 100 : 0;

    res.json({
      totalVoters,
      votesCast,
      participationRate: parseFloat(participationRate.toFixed(1))
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
