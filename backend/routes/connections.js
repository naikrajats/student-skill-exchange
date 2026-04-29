import express from 'express';
import Connection from '../models/Connection.js';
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

// Send a connection request
router.post('/', auth, async (req, res) => {
  try {
    const { recipientId, message } = req.body;

    // Check if connection already exists
    const existingConnection = await Connection.findOne({
      $or: [
        { requesterId: req.user.userId, recipientId },
        { requesterId: recipientId, recipientId: req.user.userId }
      ]
    });

    if (existingConnection) {
      return res.status(400).json({ message: 'Connection already exists or is pending' });
    }

    const newConnection = new Connection({
      requesterId: req.user.userId,
      recipientId,
      message
    });
    
    const connection = await newConnection.save();
    res.status(201).json(connection);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user connections
router.get('/', auth, async (req, res) => {
  try {
    const connections = await Connection.find({
      $or: [{ requesterId: req.user.userId }, { recipientId: req.user.userId }]
    }).populate('requesterId', 'name email').populate('recipientId', 'name email');
    res.json(connections);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update connection status
router.put('/:id', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const connection = await Connection.findById(req.params.id);

    if (!connection) {
      return res.status(404).json({ message: 'Connection not found' });
    }

    // Only recipient can accept/decline
    if (connection.recipientId.toString() !== req.user.userId) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    connection.status = status;
    await connection.save();
    res.json(connection);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
