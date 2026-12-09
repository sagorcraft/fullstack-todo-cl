import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const COOKIE_NAME = 'token';
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const cookieOptions = () => ({
  httpOnly: true, // not readable from JavaScript -> safe from XSS token theft
  sameSite: 'lax', // not sent on cross-site POST/PATCH/DELETE -> CSRF protection
  secure: process.env.NODE_ENV === 'production', // HTTPS only in production
  path: '/',
});

const sendAuth = (res, status, user) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: WEEK_MS });
  res.status(status).json({ user });
};

// POST /api/auth/register
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (email && (await User.exists({ email: String(email).toLowerCase() }))) {
      return res.status(409).json({ message: 'Email already registered' });
    }
    const user = await User.create({ name, email, password });
    sendAuth(res, 201, user);
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    sendAuth(res, 200, user);
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/logout
export const logout = (req, res) => {
  res.clearCookie(COOKIE_NAME, cookieOptions());
  res.json({ message: 'Logged out' });
};

// GET /api/auth/me
export const me = (req, res) => res.json({ user: req.user });
