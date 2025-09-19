import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema({
  sport: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Sport',
    required: true
  },
  scheduledDate: {
    type: Date,
    required: true
  },
  scheduledTime: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  maxPlayers: {
    type: Number,
    required: true
  },
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  status: {
    type: String,
    enum: ['open', 'full', 'cancelled'],
    default: 'open'
  },
  cancellationReason: {
    type: String,
    default: null
  },
  cancelledAt: {
    type: Date,
    default: null
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Update status based on participants
sessionSchema.pre('save', function(next) {
  if (this.participants.length >= this.maxPlayers) {
    this.status = 'full';
  } else if (this.status === 'full' && this.participants.length < this.maxPlayers) {
    this.status = 'open';
  }
  next();
});

export default mongoose.model('Session', sessionSchema);