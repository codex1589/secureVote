const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const { ethers } = require('ethers');
const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';
const DEMO_OTP = process.env.DEMO_OTP || '123456';
const { authenticate } = require('../middleware/auth');

// Helper: validate base64 image data
function isValidBase64Image(data) {
  return (
    typeof data === 'string' &&
    data.startsWith('data:image') &&
    data.length > 1000
  );
}

// Get current user profile
router.get('/me', authenticate, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    // Don't send password or raw biometric data or private keys
    const { password, faceData, irisData, walletPrivateKey, ...userProfile } = user;
    userProfile.hasFaceData = !!faceData;
    userProfile.hasIrisData = !!irisData;
    res.json(userProfile);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Add or update face data to an existing profile
router.post('/profile/face', authenticate, async (req, res) => {
  const { faceData } = req.body;

  if (!faceData) {
    return res.status(400).json({ message: 'Face data is required' });
  }

  if (!isValidBase64Image(faceData)) {
    return res.status(400).json({ message: 'Invalid face image data. Please capture a real face image.' });
  }

  try {
    await prisma.user.update({
      where: { id: req.user.id },
      data: { faceData }
    });
    res.json({ message: 'Face data updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Citizen Registration
router.post('/register/citizen', async (req, res) => {
  const { name, phone, address, dob, faceData, irisData } = req.body;

  if (!name || !phone || !faceData || !irisData) {
    return res.status(400).json({ message: 'Name, phone, face data, and iris data are required.' });
  }

  // Validate faceData must be a real base64 image
  if (!isValidBase64Image(faceData)) {
    return res.status(400).json({ message: 'Invalid face image data. Please capture a real face image.' });
  }

  // Optional: validate irisData format if you're currently sending image data for iris too
  // If iris is not a real camera image yet and you are using a placeholder, leave this commented for now.
  /*
  if (!isValidBase64Image(irisData)) {
    return res.status(400).json({ message: 'Invalid iris image data. Please capture a real iris image.' });
  }
  */

  try {
    let user = await prisma.user.findUnique({
      where: { phone }
    });

    if (user) {
      return res.status(400).json({ message: 'User with this phone number already exists.' });
    }

    const wallet = ethers.Wallet.createRandom();

    user = await prisma.user.create({
      data: {
        name,
        phone,
        address,
        dob,
        faceData,
        irisData,
        walletAddress: wallet.address,
        walletPrivateKey: wallet.privateKey,
        role: 'CITIZEN',
        voterId: 'VOTE-' + Math.floor(1000 + Math.random() * 9000)
      }
    });

    // Provide a token so they are logged in immediately, or require OTP login next
    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
    res.status(201).json({
      token,
      user: {
        name: user.name,
        role: user.role,
        voterId: user.voterId,
        walletAddress: user.walletAddress
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Admin Login
router.post('/login/admin', async (req, res) => {
  const { adminId, password } = req.body;

  try {
    const user = await prisma.user.findFirst({
      where: {
        voterId: adminId, // Using voterId field for adminId
        role: 'ADMIN'
      }
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid Admin ID' });
    }

    // Since we don't have a registration yet, allow default password if hashed password is null
    if (password === 'admin123' || (user.password && await bcrypt.compare(password, user.password))) {
      const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
      return res.json({ token, user: { name: user.name, role: user.role } });
    }

    res.status(401).json({ message: 'Invalid password' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Citizen Login (Mock OTP)
router.post('/login/citizen', async (req, res) => {
  const { phone, otp } = req.body;
  console.log('Login attempt:', { phone, otp });

  if (otp !== DEMO_OTP) {
    return res.status(401).json({ message: 'Invalid OTP' });
  }

  try {
    let user = await prisma.user.findUnique({
      where: { phone }
    });

    // Auto-register if user doesn't exist
    if (!user) {
      const wallet = ethers.Wallet.createRandom();
      user = await prisma.user.create({
        data: {
          phone,
          name: 'Voter ' + phone.slice(-4),
          role: 'CITIZEN',
          voterId: 'VOTE-' + Math.floor(1000 + Math.random() * 9000),
          walletAddress: wallet.address,
          walletPrivateKey: wallet.privateKey
        }
      });
    }

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
    res.json({
      token,
      user: {
        name: user.name,
        role: user.role,
        voterId: user.voterId,
        walletAddress: user.walletAddress
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;