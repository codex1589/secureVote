const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticate, authorize } = require('../middleware/auth');

// Get all elections
router.get('/', async (req, res) => {
  try {
    const elections = await prisma.election.findMany({
      orderBy: { startDate: 'desc' }
    });
    res.json(elections);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Create election (Admin only)
router.post('/', authenticate, authorize('ADMIN'), async (req, res) => {
  const { title, description, startDate, endDate, status, positions } = req.body;

  try {
    const election = await prisma.election.create({
      data: {
        title,
        description,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        status: status || 'UPCOMING',
        positions: {
          create: positions && positions.length > 0
            ? positions.map(p => ({ title: p }))
            : [{ title: 'Default' }]
        }
      }
    });
    res.status(201).json(election);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.get('/getResults', authenticate, async (req, res) => {
  try {
    const isCitizen = req.user.role === 'CITIZEN';
    
    const elections = await prisma.election.findMany({
      where: isCitizen ? {
        status: 'COMPLETED',
      } : {},
      include: {
        positions: {
          include: {
            candidates: {
              include: {
                votes: true,
              },
            },
          },
        },
      },
    });
    console.log(elections, "ELECTIONS")
    const formatted = elections.map((election) => ({
      id: election.id,
      title: election.title,
      description: election.description,
      status: election.status,
      startDate: election.startDate,
      endDate: election.endDate,
      positions: election.positions.map((position) => ({
        id: position.id,
        title: position.title,
        candidates: position.candidates.map((candidate) => ({
          id: candidate.id,
          name: candidate.name,
          party: candidate.party,
          votes: candidate.votes.length,
        })),
      })),
    }));

    return res.json({
      success: true,
      elections: formatted,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch results",
    });
  }
});

// Get election details with candidates
router.get('/:id', async (req, res) => {
  try {
    const election = await prisma.election.findUnique({
      where: { id: req.params.id },
      include: {
        positions: {
          include: { candidates: true }
        }
      }
    });

    if (!election) {
      return res.status(404).json({ message: 'Election not found' });
    }

    res.json(election);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Update election status (Admin only)
router.patch('/:id/status', authenticate, authorize('ADMIN'), async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['UPCOMING', 'ACTIVE', 'COMPLETED'];

  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ message: `Status must be one of: ${validStatuses.join(', ')}` });
  }

  try {
    const election = await prisma.election.update({
      where: { id: req.params.id },
      data: { status }
    });
    res.json(election);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
