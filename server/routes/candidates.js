const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticate, authorize } = require('../middleware/auth');

// Add candidate (Admin only)
router.post('/', authenticate, authorize('ADMIN'), async (req, res) => {
  const { name, party, symbol, photo, description, positionId } = req.body;

  try {
    const candidate = await prisma.candidate.create({
      data: {
        name,
        party,
        symbol,
        photo,
        description,
        positionId
      }
    });
    res.status(201).json(candidate);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get candidates for an election
router.get('/election/:electionId', async (req, res) => {
  try {
    const candidates = await prisma.candidate.findMany({
      where: { electionId: req.params.electionId }
    });
    res.json(candidates);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
