import express from 'express';
import passport from 'passport';
import User from '../models/User.js';
import { ensureAuthenticated } from '../middleware/auth.js';

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { email, password, fullName, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Create new user
    const user = new User({
      email,
      password,
      fullName,
      role: role || 'player'
    });

    await user.save();

    // Log in the user after registration
    req.login(user, (err) => {
      if (err) {
        return res.status(500).json({ message: 'Error logging in after registration' });
      }
      
      const userResponse = {
        id: user._id,
        email: user.email,
        fullName: user.fullName,
        role: user.role
      };
      
      res.status(201).json({ 
        message: 'User registered successfully', 
        user: userResponse 
      });
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Login
router.post('/login', (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) {
      return res.status(500).json({ message: 'Server error' });
    }
    
    if (!user) {
      return res.status(400).json({ message: info.message || 'Invalid credentials' });
    }

    req.login(user, (err) => {
      if (err) {
        return res.status(500).json({ message: 'Error logging in' });
      }
      
      const userResponse = {
        id: user._id,
        email: user.email,
        fullName: user.fullName,
        role: user.role
      };
      
      res.json({ 
        message: 'Login successful', 
        user: userResponse 
      });
    });
  })(req, res, next);
});

// Logout
router.post('/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ message: 'Error logging out' });
    }
    res.json({ message: 'Logout successful' });
  });
});

// Get current user
router.get('/me', ensureAuthenticated, (req, res) => {
  const userResponse = {
    id: req.user._id,
    email: req.user.email,
    fullName: req.user.fullName,
    role: req.user.role
  };
  res.json({ user: userResponse });
});

export default router;