import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// temporary user list (will plug into MongoDB when Member 4 connects schemas)
const users = [];

const createToken = (user) => {
  const secret = process.env.JWT_SECRET || 'dev_secret_key_123';
  return jwt.sign({ id: user.id, username: user.username }, secret, { expiresIn: '7d' });
};

export const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Please fill in all fields' });
    }

    const exists = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() || u.username.toLowerCase() === username.toLowerCase()
    );

    if (exists) {
      return res.status(400).json({ error: 'Username or email already taken' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = {
      id: `usr_${Date.now()}`,
      username,
      email: email.toLowerCase(),
      password: hashedPassword,
      rating: 1200,
      createdAt: new Date(),
    };

    users.push(newUser);

    const token = createToken(newUser);
    return res.status(201).json({
      message: 'Account created',
      token,
      user: { id: newUser.id, username: newUser.username, email: newUser.email },
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to register user' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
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
      user: { id: user.id, username: user.username, email: user.email, rating: user.rating },
    });
  } catch (err) {
    return res.status(500).json({ error: 'Login failed' });
  }
};

export const getProfile = (req, res) => {
  const user = users.find((u) => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      rating: user.rating,
    },
  });
};
