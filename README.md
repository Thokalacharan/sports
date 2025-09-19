# Sports Scheduler Application

A full-stack sports session management application built with React, Node.js, Express, and MongoDB.

## Features

- 🔐 User authentication (register/login)
- 👥 Role-based access (Admin, Publisher, Player)
- 🏆 Sports management (create, edit, delete sports)
- 📅 Session scheduling and management
- 🎯 Join/leave sports sessions
- 📱 Responsive design with Tailwind CSS
- 🔒 Secure session management with Passport.js

## Tech Stack

### Frontend
- ⚡️ Vite for fast development and building
- ⚛️ React 18 with TypeScript
- 🎨 Tailwind CSS for styling
- 📦 Axios for API calls
- 🎯 Lucide React for icons

### Backend
- 🚀 Node.js with Express
- 🗄️ MongoDB with Mongoose
- 🔐 Passport.js for authentication
- 🍪 Express-session for session management
- 🔒 bcryptjs for password hashing

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd project
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   Create a `.env` file in the root directory:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/sports-scheduler
   SESSION_SECRET=your-super-secret-session-key-change-this-in-production
   CLIENT_URL=http://localhost:5173
   ```

4. Start MongoDB:
   - If using local MongoDB, make sure it's running on port 27017
   - If using MongoDB Atlas, update the `MONGODB_URI` in your `.env` file

### Running the Application

#### Option 1: Run both frontend and backend together
```bash
npm run dev:full
```

#### Option 2: Run frontend and backend separately

Terminal 1 (Backend):
```bash
npm run server
```

Terminal 2 (Frontend):
```bash
npm run dev
```

### Access the Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- Health Check: http://localhost:5000/api/health

## Available Scripts

- `npm run dev` - Start frontend development server
- `npm run server` - Start backend server
- `npm run dev:full` - Start both frontend and backend concurrently
- `npm run build` - Build frontend for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## User Roles

### Player
- Browse available sports sessions
- Join/leave sessions
- View session details

### Publisher
- All player capabilities
- Create and manage sports
- Schedule new sessions

### Admin
- All publisher capabilities
- Manage all users
- Full system access

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Sports
- `GET /api/sports` - Get all sports
- `POST /api/sports` - Create new sport (Publisher/Admin)
- `PUT /api/sports/:id` - Update sport (Publisher/Admin)
- `DELETE /api/sports/:id` - Delete sport (Publisher/Admin)

### Sessions
- `GET /api/sessions` - Get all sessions
- `POST /api/sessions` - Create new session (Publisher/Admin)
- `POST /api/sessions/:id/join` - Join session (Player)
- `POST /api/sessions/:id/leave` - Leave session (Player)
- `PUT /api/sessions/:id` - Update session (Publisher/Admin)
- `DELETE /api/sessions/:id` - Delete session (Publisher/Admin)

### Users
- `GET /api/users` - Get all users (Admin)
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `PUT /api/users/:id/role` - Update user role (Admin)

## Project Structure

```
project/
├── src/                    # Frontend source code
│   ├── components/         # React components
│   │   ├── AdminDashboard.tsx
│   │   ├── AuthForm.tsx
│   │   ├── Navigation.tsx
│   │   ├── PlayerDashboard.tsx
│   │   ├── SessionForm.tsx
│   │   └── SportForm.tsx
│   ├── lib/               # API utilities
│   │   └── api.ts
│   ├── App.tsx            # Main App component
│   ├── main.tsx           # Application entry point
│   └── index.css          # Global styles
├── server/                # Backend source code
│   ├── config/            # Configuration files
│   │   └── passport.js
│   ├── middleware/        # Express middleware
│   │   └── auth.js
│   ├── models/            # Mongoose models
│   │   ├── User.js
│   │   ├── Sport.js
│   │   └── Session.js
│   ├── routes/            # API routes
│   │   ├── auth.js
│   │   ├── sports.js
│   │   ├── sessions.js
│   │   └── users.js
│   └── index.js           # Server entry point
├── package.json           # Dependencies and scripts
└── README.md             # This file
```

## Development

### Code Style
- ESLint is configured for code linting
- TypeScript for type safety
- Prettier for code formatting (recommended)

### Database
- MongoDB with Mongoose ODM
- Collections: users, sports, sessions
- Automatic password hashing
- Timestamps on all models

## Deployment

### Frontend
1. Build the frontend: `npm run build`
2. Deploy the `dist` folder to your hosting service

### Backend
1. Set production environment variables
2. Deploy to your Node.js hosting service (Heroku, Railway, etc.)
3. Ensure MongoDB is accessible from your hosting service

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

This project is licensed under the MIT License.