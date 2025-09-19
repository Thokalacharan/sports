import express from 'express';
import Session from '../models/Session.js';
import Sport from '../models/Sport.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get session reports (admin only)
router.get('/sessions', requireAdmin, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    // Default to last 30 days if no dates provided
    const defaultStartDate = new Date();
    defaultStartDate.setDate(defaultStartDate.getDate() - 30);
    
    const start = startDate ? new Date(startDate) : defaultStartDate;
    const end = endDate ? new Date(endDate) : new Date();
    
    // Get sessions in date range
    const sessions = await Session.find({
      scheduledDate: {
        $gte: start,
        $lte: end
      }
    }).populate('sport', 'name');

    // Calculate statistics
    const totalSessions = sessions.length;
    const completedSessions = sessions.filter(s => s.status === 'open' || s.status === 'full').length;
    const cancelledSessions = sessions.filter(s => s.status === 'cancelled').length;
    
    // Sport popularity
    const sportStats = {};
    sessions.forEach(session => {
      const sportName = session.sport.name;
      if (!sportStats[sportName]) {
        sportStats[sportName] = {
          totalSessions: 0,
          totalParticipants: 0,
          completedSessions: 0
        };
      }
      sportStats[sportName].totalSessions++;
      sportStats[sportName].totalParticipants += session.participants.length;
      if (session.status !== 'cancelled') {
        sportStats[sportName].completedSessions++;
      }
    });

    // Convert to array and sort by popularity
    const sportPopularity = Object.entries(sportStats)
      .map(([name, stats]) => ({
        name,
        ...stats,
        averageParticipants: stats.totalParticipants / stats.totalSessions
      }))
      .sort((a, b) => b.totalParticipants - a.totalParticipants);

    res.json({
      period: {
        startDate: start,
        endDate: end
      },
      summary: {
        totalSessions,
        completedSessions,
        cancelledSessions,
        completionRate: totalSessions > 0 ? (completedSessions / totalSessions * 100).toFixed(2) : 0
      },
      sportPopularity
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user activity reports (admin only)
router.get('/users', requireAdmin, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const defaultStartDate = new Date();
    defaultStartDate.setDate(defaultStartDate.getDate() - 30);
    
    const start = startDate ? new Date(startDate) : defaultStartDate;
    const end = endDate ? new Date(endDate) : new Date();
    
    // Get sessions with participants in date range
    const sessions = await Session.find({
      scheduledDate: {
        $gte: start,
        $lte: end
      }
    }).populate('participants', 'fullName email');

    // Calculate user activity
    const userActivity = {};
    sessions.forEach(session => {
      session.participants.forEach(participant => {
        const userId = participant._id.toString();
        if (!userActivity[userId]) {
          userActivity[userId] = {
            name: participant.fullName,
            email: participant.email,
            sessionsJoined: 0,
            sessionsCreated: 0
          };
        }
        userActivity[userId].sessionsJoined++;
      });
      
      // Count sessions created
      const creatorId = session.createdBy.toString();
      if (!userActivity[creatorId]) {
        userActivity[creatorId] = {
          name: 'Unknown',
          email: 'Unknown',
          sessionsJoined: 0,
          sessionsCreated: 0
        };
      }
      userActivity[creatorId].sessionsCreated++;
    });

    // Convert to array and sort by activity
    const userStats = Object.values(userActivity)
      .map(user => ({
        ...user,
        totalActivity: user.sessionsJoined + user.sessionsCreated
      }))
      .sort((a, b) => b.totalActivity - a.totalActivity);

    res.json({
      period: {
        startDate: start,
        endDate: end
      },
      userActivity: userStats
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;
