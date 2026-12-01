import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { getDBStatus } from '../config/db.js';

const memoryUsers = [];

const createToken = (user) => {
  const secret = process.env.JWT_SECRET || 'dev_secret_key_123';
  return jwt.sign({ id: user._id || user.id, username: user.username }, secret, { expiresIn: '7d' });
};

export const register = async (req, res) => {
  try {
    const { username, name, fullName, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Please fill in all fields' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const cleanUsername = username.toLowerCase().trim();
    const cleanFullName = fullName || name || cleanUsername;

    if (getDBStatus()) {
      const exists = await User.findOne({
        $or: [{ email: cleanEmail }, { username: cleanUsername }],
      });

      if (exists) {
        return res.status(400).json({ error: 'Username or email already taken' });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const user = await User.create({
        username: cleanUsername,
        fullName: cleanFullName,
        email: cleanEmail,
        password: hashedPassword,
        rating: 1200,
      });

      const token = createToken(user);
      return res.status(201).json({
        message: 'Account created',
        token,
        user: { id: user._id, username: user.username, fullName: user.fullName, email: user.email },
      });
    }

    const exists = memoryUsers.find(
      (u) => u.email === cleanEmail || u.username === cleanUsername
    );

    if (exists) {
      return res.status(400).json({ error: 'Username or email already taken' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = {
      id: `usr_${Date.now()}`,
      username: cleanUsername,
      fullName: cleanFullName,
      email: cleanEmail,
      password: hashedPassword,
      rating: 1200,
      createdAt: new Date(),
    };

    memoryUsers.push(newUser);

    const token = createToken(newUser);
    return res.status(201).json({
      message: 'Account created',
      token,
      user: { id: newUser.id, username: newUser.username, fullName: newUser.fullName, email: newUser.email },
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Failed to register user' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const cleanEmail = email.toLowerCase().trim();

    if (getDBStatus()) {
      const user = await User.findOne({ email: cleanEmail });
      if (!user) {
        return res.status(400).json({ error: 'Invalid credentials' });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({ error: 'Invalid credentials' });
      }

      const token = createToken(user);
      return res.json({
        message: 'Logged in',
        token,
        user: { id: user._id, username: user.username, fullName: user.fullName, email: user.email, rating: user.rating },
      });
    }

    const user = memoryUsers.find((u) => u.email === cleanEmail);
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const token = createToken(user);
    return res.json({
      message: 'Logged in',
      token,
      user: { id: user.id, username: user.username, fullName: user.fullName, email: user.email, rating: user.rating },
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Login failed' });
  }
};

export const getProfile = async (req, res) => {
  try {
    if (getDBStatus()) {
      const user = await User.findById(req.user.id).select('-password');
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      return res.json({ user });
    }

    const user = memoryUsers.find((u) => u.id === req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      user: {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        email: user.email,
        rating: user.rating,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch profile' });
  }
};
