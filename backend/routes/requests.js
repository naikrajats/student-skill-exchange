import express from 'express';
import HelpRequest from '../models/HelpRequest.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'No token, authorization denied' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret123');
    req.user = decoded;
    next();
  } catch (e) {
    res.status(400).json({ message: 'Token is not valid' });
  }
};

// Create a request
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, tags } = req.body;
    const newRequest = new HelpRequest({
      userId: req.user.userId,
      title,
      description,
      tags
    });
    const request = await newRequest.save();
    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all requests
router.get('/', auth, async (req, res) => {
  try {
    const requests = await HelpRequest.find().populate('userId', 'name').sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
