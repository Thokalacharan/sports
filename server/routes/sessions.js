import express from 'express';
import Session from '../models/Session.js';
import Sport from '../models/Sport.js';
import { ensureAuthenticated, requirePublisher } from '../middleware/auth.js';

const router = express.Router();

// Get all sessions with sport details (public)
router.get('/', async (req, res) => {
  try {
    const sessions = await Session.find()
      .populate('sport', 'name description')
      .populate('participants', 'fullName email')
      .populate('createdBy', 'fullName email')
      .sort({ scheduledDate: 1, scheduledTime: 1 });

    // Add computed fields
    const sessionsWithDetails = sessions.map(session => {
      const isJoined = req.user ? 
        session.participants.some(p => p._id.toString() === req.user._id.toString()) : 
        false;
      
      return {
        ...session.toObject(),
        sportName: session.sport ? session.sport.name : 'Unknown Sport',
        currentPlayers: session.participants.length,
        isJoined: isJoined
      };
    });

    res.json(sessionsWithDetails);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get single session
router.get('/:id', ensureAuthenticated, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id)
      .populate('sport', 'name description')
      .populate('participants', 'fullName email')
      .populate('createdBy', 'fullName email');
    
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    const sessionWithDetails = {
      ...session.toObject(),
      sportName: session.sport.name,
      currentPlayers: session.participants.length,
      isJoined: session.participants.some(p => p._id.toString() === req.user._id.toString())
    };
    
    res.json(sessionWithDetails);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create session (admin/publisher only)
router.post('/', requirePublisher, async (req, res) => {
  try {
    const { sportId, scheduledDate, scheduledTime, location } = req.body;

    // Verify sport exists
    const sport = await Sport.findById(sportId);
    if (!sport) {
      return res.status(404).json({ message: 'Sport not found' });
    }

    const session = new Session({
      sport: sportId,
      scheduledDate,
      scheduledTime,
      location,
      maxPlayers: sport.maxPlayers,
      createdBy: req.user._id
    });

    await session.save();
    await session.populate([
      { path: 'sport', select: 'name description' },
      { path: 'participants', select: 'fullName email' },
      { path: 'createdBy', select: 'fullName email' }
    ]);

    const sessionWithDetails = {
      ...session.toObject(),
      sportName: session.sport.name,
      currentPlayers: session.participants.length,
      isJoined: false
    };
    
    res.status(201).json(sessionWithDetails);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Join session
router.post('/:id/join', ensureAuthenticated, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    // Check if already joined
    if (session.participants.includes(req.user._id)) {
      return res.status(400).json({ message: 'Already joined this session' });
    }

    // Check if session is full
    if (session.participants.length >= session.maxPlayers) {
      return res.status(400).json({ message: 'Session is full' });
    }

    // Check if session is open
    if (session.status !== 'open') {
      return res.status(400).json({ message: 'Session is not open for joining' });
    }

    session.participants.push(req.user._id);
    await session.save();

    await session.populate([
      { path: 'sport', select: 'name description' },
      { path: 'participants', select: 'fullName email' },
      { path: 'createdBy', select: 'fullName email' }
    ]);

    const sessionWithDetails = {
      ...session.toObject(),
      sportName: session.sport.name,
      currentPlayers: session.participants.length,
      isJoined: true
    };
    
    res.json(sessionWithDetails);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Leave session
router.post('/:id/leave', ensureAuthenticated, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    // Check if user is in the session
    if (!session.participants.includes(req.user._id)) {
      return res.status(400).json({ message: 'Not joined in this session' });
    }

    session.participants = session.participants.filter(
      p => p.toString() !== req.user._id.toString()
    );
    await session.save();

    await session.populate([
      { path: 'sport', select: 'name description' },
      { path: 'participants', select: 'fullName email' },
      { path: 'createdBy', select: 'fullName email' }
    ]);

    const sessionWithDetails = {
      ...session.toObject(),
      sportName: session.sport.name,
      currentPlayers: session.participants.length,
      isJoined: false
    };
    
    res.json(sessionWithDetails);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update session (admin/publisher only)
router.put('/:id', requirePublisher, async (req, res) => {
  try {
    const { scheduledDate, scheduledTime, location, status } = req.body;
    
    const session = await Session.findById(req.params.id);
    
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    // Check if user is admin or the creator
    if (req.user.role !== 'admin' && session.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this session' });
    }

    session.scheduledDate = scheduledDate || session.scheduledDate;
    session.scheduledTime = scheduledTime || session.scheduledTime;
    session.location = location || session.location;
    session.status = status || session.status;

    await session.save();
    await session.populate([
      { path: 'sport', select: 'name description' },
      { path: 'participants', select: 'fullName email' },
      { path: 'createdBy', select: 'fullName email' }
    ]);

    const sessionWithDetails = {
      ...session.toObject(),
      sportName: session.sport.name,
      currentPlayers: session.participants.length,
      isJoined: session.participants.some(p => p._id.toString() === req.user._id.toString())
    };
    
    res.json(sessionWithDetails);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Cancel session (admin/publisher only)
router.post('/:id/cancel', ensureAuthenticated, async (req, res) => {
  try {
    const { reason } = req.body;
    const session = await Session.findById(req.params.id);
    
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    // Check if user is admin or the creator
    if (req.user.role !== 'admin' && session.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to cancel this session' });
    }

    if (session.status === 'cancelled') {
      return res.status(400).json({ message: 'Session is already cancelled' });
    }

    session.status = 'cancelled';
    session.cancellationReason = reason || 'No reason provided';
    session.cancelledAt = new Date();
    await session.save();

    await session.populate([
      { path: 'sport', select: 'name description' },
      { path: 'participants', select: 'fullName email' },
      { path: 'createdBy', select: 'fullName email' }
    ]);

    const sessionWithDetails = {
      ...session.toObject(),
      sportName: session.sport.name,
      currentPlayers: session.participants.length,
      isJoined: session.participants.some(p => p._id.toString() === req.user._id.toString())
    };
    
    res.json(sessionWithDetails);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete session (admin/publisher only)
router.delete('/:id', requirePublisher, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    // Check if user is admin or the creator
    if (req.user.role !== 'admin' && session.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this session' });
    }

    await Session.findByIdAndDelete(req.params.id);
    res.json({ message: 'Session deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;