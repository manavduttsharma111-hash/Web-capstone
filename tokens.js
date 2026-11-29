import jwt from 'jsonwebtoken';
import crypto from 'crypto';

export const createAccessToken = (user) => jwt.sign(
  { sub: user._id.toString(), role: user.role },
  process.env.JWT_ACCESS_SECRET,
  { expiresIn: '15m' }
);

export const createRefreshToken = (user) => jwt.sign(
  { sub: user._id.toString(), tokenId: crypto.randomUUID() },
  process.env.JWT_REFRESH_SECRET,
  { expiresIn: '7d' }
);

export const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');
