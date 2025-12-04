const express = require('express');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const database = require('../config/database');
const { generateToken } = require('../middleware/auth');

const router = express.Router();
const db = database.getDb();

// Register
router.post('/register', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('name').trim().isLength({ min: 2 }),
  body('role').isIn(['shopkeeper', 'customer'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { email, password, name, role, phone, address } = req.body;

    // Check if user already exists
    db.get('SELECT id FROM users WHERE email = ?', [email], async (err, row) => {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }

      if (row) {
        return res.status(400).json({ 
          message: 'An account with this email already exists. Please sign in instead.' 
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Insert new user
      db.run(
        'INSERT INTO users (email, password, name, role, phone, address) VALUES (?, ?, ?, ?, ?, ?)',
        [email, hashedPassword, name, role, phone || null, address || null],
        function(err) {
          if (err) {
            return res.status(500).json({ message: 'Failed to create account' });
          }

          // If shopkeeper, create a shop
          if (role === 'shopkeeper') {
            db.run(
              'INSERT INTO shops (name, description, owner_id) VALUES (?, ?, ?)',
              [`${name}'s Shop`, `Welcome to ${name}'s shop!`, this.lastID],
              (err) => {
                if (err) {
                  console.error('Failed to create shop:', err);
                }
              }
            );
          }

          res.status(201).json({ 
            message: 'Account created successfully! You can now sign in.',
            userId: this.lastID 
          });
        }
      );
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Registration failed. Please try again.' });
  }
});

// Login
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
  body('role').isIn(['shopkeeper', 'customer'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { email, password, role } = req.body;

    // Find user
    db.get(
      'SELECT * FROM users WHERE email = ? AND role = ?', 
      [email, role], 
      async (err, user) => {
        if (err) {
          return res.status(500).json({ message: 'Database error' });
        }

        if (!user) {
          return res.status(400).json({ 
            message: 'No account found with this email and role. Please sign up first.' 
          });
        }

        // Check password
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
          return res.status(400).json({ 
            message: 'Incorrect password. Please try again.' 
          });
        }

        // Generate token
        const token = generateToken(user);

        // Remove password from response
        const { password: _, ...userWithoutPassword } = user;

        res.json({
          message: `Welcome back, ${user.name}! Login successful.`,
          token,
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            phone: user.phone,
            address: user.address,
            avatar: user.avatar,
            createdAt: user.created_at
          }
        });
      }
    );
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed. Please try again.' });
  }
});

// Get current user
router.get('/me', require('../middleware/auth').authenticateToken, (req, res) => {
  db.get('SELECT id, email, name, role, phone, address, avatar, created_at FROM users WHERE id = ?', 
    [req.user.id], (err, user) => {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      res.json({ user });
    });
});

module.exports = router;