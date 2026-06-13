const express = require('express');
const router = express.Router();
const prisma = require('../prismaClient'); // 👈 අපේ අලුත් Prisma Client එක

// @desc    Add a new website to monitor
// @route   POST /api/monitors
router.post('/', async (req, res) => {
  try {
    const { name, url } = req.body;

    if (!name || !url) {
      return res.status(400).json({ message: 'Please add a name and URL' });
    }

    // Prisma පාවිච්චි කරලා SQLite වලට ඩේටා දානවා
    const monitor = await prisma.monitor.create({
      data: { name, url }
    });
    
    res.status(201).json(monitor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all monitored websites
// @route   GET /api/monitors
router.get('/', async (req, res) => {
  try {
    // Prisma වලින් ඔක්කොම මොනිටර්ස් ටික ගන්නවා
    const monitors = await prisma.monitor.findMany();
    res.status(200).json(monitors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;