// Middleware to ensure user is authenticated
export const ensureAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: 'Please log in to access this resource' });
};

// Middleware to ensure user has admin role
export const requireAdmin = (req, res, next) => {
  if (req.isAuthenticated() && req.user.role === 'admin') {
    return next();
  }
  res.status(403).json({ message: 'Admin access required' });
};

// Middleware to ensure user has publisher or admin role
export const requirePublisher = (req, res, next) => {
  if (req.isAuthenticated() && (req.user.role === 'publisher' || req.user.role === 'admin')) {
    return next();
  }
  res.status(403).json({ message: 'Publisher or admin access required' });
};

// Middleware to ensure user has player role (or higher)
export const requirePlayer = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(403).json({ message: 'Player access required' });
};