import express from 'express';
import User from '../models/User.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

// Middleware to verify token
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

// Get current user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update profile (skills)
router.put('/profile', auth, async (req, res) => {
  try {
    const { bio, skillsOffered, skillsNeeded } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { $set: { bio, skillsOffered, skillsNeeded } },
      { new: true }
    ).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all users (Skill Directory)
router.get('/directory', auth, async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.user.userId } }).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get Matches
router.get('/matches', auth, async (req, res) => {
  try {
    const mode = req.query.mode || 'needed';
    const currentUser = await User.findById(req.user.userId);
    const users = await User.find({ _id: { $ne: req.user.userId }, isBlocked: { $ne: true } }).select('-password');

    // Helper: exact case-insensitive match
    const skillMatch = (a, b) => {
      return a.toLowerCase().trim() === b.toLowerCase().trim();
    };

    let matches;

    if (mode === 'same') {
      // Match people who share at least one same offered skill
      matches = users.map(user => {
        const mySkills = currentUser.skillsOffered.map(s => s.skillName);
        const theirSkills = user.skillsOffered.map(s => s.skillName);
        const common = [];
        mySkills.forEach(ms => {
          theirSkills.forEach(ts => {
            if (skillMatch(ms, ts) && !common.includes(ts)) common.push(ts);
          });
        });
        return {
          user,
          score: common.length,
          matchedSkills: common,
          reason: common.length > 0 ? `You both know: ${common.join(', ')}` : ''
        };
      }).filter(m => m.score > 0).sort((a, b) => b.score - a.score);
    } else {
      // Match people who offer what you need OR need what you offer
      // Even 1 skill overlap counts
      matches = users.map(user => {
        let score = 0;
        const matchedSkills = [];
        const reasons = [];

        // They offer what I need
        currentUser.skillsNeeded.forEach(need => {
          const found = user.skillsOffered.find(o => skillMatch(o.skillName, need));
          if (found && !matchedSkills.includes(found.skillName)) {
            score++;
            matchedSkills.push(found.skillName);
            reasons.push(`${user.name} can teach you ${found.skillName}`);
          }
        });

        // I offer what they need
        user.skillsNeeded.forEach(need => {
          const found = currentUser.skillsOffered.find(o => skillMatch(o.skillName, need));
          if (found && !matchedSkills.includes(found.skillName)) {
            score++;
            matchedSkills.push(found.skillName);
            reasons.push(`You can teach them ${found.skillName}`);
          }
        });

        // Also check if any of my offered matches any of their offered (collaboration)
        if (score === 0) {
          currentUser.skillsOffered.forEach(myOffer => {
            const found = user.skillsOffered.find(o => skillMatch(o.skillName, myOffer.skillName));
            if (found && !matchedSkills.includes(found.skillName)) {
              score++;
              matchedSkills.push(found.skillName);
              reasons.push(`You both know ${found.skillName} — great for collaboration!`);
            }
          });
        }

        return { user, score, matchedSkills, reason: reasons.join('. ') || '' };
      }).filter(m => m.score > 0).sort((a, b) => b.score - a.score);
    }

    res.json(matches);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
