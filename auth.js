import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { createAccessToken, createRefreshToken, hashToken } from '../utils/tokens.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
const cookieOptions = () => ({
  httpOnly: true, secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax', maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/api/auth'
});

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, role = 'patient' } = req.body;
    if (!name || !email || !password || password.length < 8)
      return res.status(400).json({ message: 'Name, email and password (8+ characters) are required' });
    if (!['patient', 'caregiver'].includes(role))
      return res.status(400).json({ message: 'Choose patient or caregiver role' });
    if (await User.findOne({ email: email.toLowerCase() }))
      return res.status(409).json({ message: 'Email is already registered' });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 12), role });
    const refresh = createRefreshToken(user);
    user.refreshTokenHash = hashToken(refresh);
    await user.save();
    res.cookie('refreshToken', refresh, cookieOptions());
    res.status(201).json({ accessToken: createAccessToken(user), user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (e) { next(e); }
});

router.post('/login', async (req, res, next) => {
  try {
    const user = await User.findOne({ email: (req.body.email || '').toLowerCase() });
    if (!user || !(await bcrypt.compare(req.body.password || '', user.password)))
      return res.status(401).json({ message: 'Invalid email or password' });
    const refresh = createRefreshToken(user);
    user.refreshTokenHash = hashToken(refresh);
    await user.save();
    res.cookie('refreshToken', refresh, cookieOptions());
    res.json({ accessToken: createAccessToken(user), user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (e) { next(e); }
});

router.post('/refresh', async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ message: 'Refresh token missing' });
    const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(payload.sub);
    if (!user || user.refreshTokenHash !== hashToken(token)) return res.status(401).json({ message: 'Refresh token invalid' });
    const nextRefresh = createRefreshToken(user);
    user.refreshTokenHash = hashToken(nextRefresh);
    await user.save();
    res.cookie('refreshToken', nextRefresh, cookieOptions());
    res.json({ accessToken: createAccessToken(user) });
  } catch { res.status(401).json({ message: 'Refresh token expired or invalid' }); }
});

router.post('/logout', async (req, res) => {
  const token = req.cookies.refreshToken;
  if (token) {
    try {
      const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
      await User.findByIdAndUpdate(payload.sub, { refreshTokenHash: null });
    } catch {}
  }
  res.clearCookie('refreshToken', { ...cookieOptions(), maxAge: undefined });
  res.json({ message: 'Logged out' });
});

router.get('/me', authenticate, (req, res) => res.json({ user: req.user }));
export default router;
