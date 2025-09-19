import express from 'express';
import Sport from '../models/Sport.js';
import { ensureAuthenticated, requirePublisher } from '../middleware/auth.js';

const router = express.Router();

// Get all sports (public)
router.get('/', async (req, res) => {
  try {
    const sports = await Sport.find()
      .populate('createdBy', 'fullName email')
      .sort({ createdAt: -1 });
    res.json(sports);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get single sport
router.get('/:id', ensureAuthenticated, async (req, res) => {
  try {
    const sport = await Sport.findById(req.params.id)
      .populate('createdBy', 'fullName email');
    
    if (!sport) {
      return res.status(404).json({ message: 'Sport not found' });
    }
    
    res.json(sport);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create sport (admin/publisher only)
router.post('/', requirePublisher, async (req, res) => {
  try {
    const { name, description, maxPlayers } = req.body;

    const sport = new Sport({
      name,
      description,
      maxPlayers,
      createdBy: req.user._id
    });

    await sport.save();
    await sport.populate('createdBy', 'fullName email');
    
    res.status(201).json(sport);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Sport with this name already exists' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update sport (admin/publisher only)
router.put('/:id', requirePublisher, async (req, res) => {
  try {
    const { name, description, maxPlayers } = req.body;
    
    const sport = await Sport.findById(req.params.id);
    
    if (!sport) {
      return res.status(404).json({ message: 'Sport not found' });
    }

    // Check if user is admin or the creator
    if (req.user.role !== 'admin' && sport.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this sport' });
    }

    sport.name = name || sport.name;
    sport.description = description || sport.description;
    sport.maxPlayers = maxPlayers || sport.maxPlayers;

    await sport.save();
    await sport.populate('createdBy', 'fullName email');
    
    res.json(sport);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete sport (admin/publisher only)
router.delete('/:id', requirePublisher, async (req, res) => {
  try {
    const sport = await Sport.findById(req.params.id);
    
    if (!sport) {
      return res.status(404).json({ message: 'Sport not found' });
    }

    // Check if user is admin or the creator
    if (req.user.role !== 'admin' && sport.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this sport' });
    }

    await Sport.findByIdAndDelete(req.params.id);
    res.json({ message: 'Sport deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;