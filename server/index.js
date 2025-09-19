import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import passport from 'passport';
import dotenv from 'dotenv';
import passportConfig from './config/passport.js';

import authRoutes from './routes/auth.js';
import sportsRoutes from './routes/sports.js';
import sessionsRoutes from './routes/sessions.js';
import usersRoutes from './routes/users.js';
import reportsRoutes from './routes/reports.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI || 'mongodb+srv://thokalacharannaidu:charanvishnu@cluster0.kfswtz8.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0'
  }),
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// Passport configuration
passportConfig(passport);

// Connect to MongoDB
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb+srv://thokalacharannaidu:charanvishnu@cluster0.kfswtz8.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';
    console.log('Connecting to MongoDB...');
    console.log('MongoDB URI:', mongoURI.substring(0, 50) + '...'); // Log first 50 chars for debugging
    await mongoose.connect(mongoURI);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    console.log('Please check your MongoDB Atlas connection string in the .env file');
    console.log('Make sure your IP is whitelisted in MongoDB Atlas');
    process.exit(1);
  }
};

connectDB();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/sports', sportsRoutes);
app.use('/api/sessions', sessionsRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/reports', reportsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});