import express from 'express';
import User from '../models/User.js';

const router = express.Router();

const ADMIN_PASSWORD = 'admin@123';

const authAdmin = (req, res, next) => {
  const password = req.header('x-admin-password');
  if (!password || password !== ADMIN_PASSWORD) {
    return res.status(403).json({ message: 'Access denied. Invalid admin password.' });
  }
  next();
};

// Get all users
router.get('/users', authAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a user
router.delete('/users/:id', authAdmin, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
        return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Block/Unblock a user
router.put('/users/:id/block', authAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    user.isBlocked = !user.isBlocked;
    await user.save();
    res.json({ message: user.isBlocked ? 'User blocked' : 'User unblocked', user });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
