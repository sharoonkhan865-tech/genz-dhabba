import 'dotenv/config';
import jwt from 'jsonwebtoken';

export function authenticateToken(req, res, next) {
  const authorization = req.get('authorization');
  const [scheme, token] = authorization?.split(' ') || [];

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Authentication required.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const userId = typeof payload === 'object' ? Number(payload.sub) : NaN;
    if (!Number.isInteger(userId)) {
      return res.status(401).json({ message: 'Invalid or expired token.' });
    }

    req.user = { id: userId, email: payload.email, role: payload.role };
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission to access this resource.' });
    }

    return next();
  };
}
