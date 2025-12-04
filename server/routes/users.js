const express = require('express');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const database = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
const db = database.getDb();

// Get user profile
router.get('/profile', authenticateToken, (req, res) => {
  db.get(
    'SELECT id, email, name, role, phone, address, avatar, created_at FROM users WHERE id = ?',
    [req.user.id],
    (err, user) => {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      res.json({ user });
    }
  );
});

// Update user profile
router.put('/profile', [
  authenticateToken,
  body('name').optional().trim().isLength({ min: 2 }),
  body('phone').optional().trim(),
  body('address').optional().trim(),
  body('avatar').optional().isURL()
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      message: 'Validation failed', 
      errors: errors.array() 
    });
  }

  const { name, phone, address, avatar } = req.body;
  const updates = {};
  
  if (name !== undefined) updates.name = name;
  if (phone !== undefined) updates.phone = phone;
  if (address !== undefined) updates.address = address;
  if (avatar !== undefined) updates.avatar = avatar;

  const fields = Object.keys(updates);
  if (fields.length === 0) {
    return res.status(400).json({ message: 'No valid fields to update' });
  }

  const setClause = fields.map(field => `${field} = ?`).join(', ');
  const values = fields.map(field => updates[field]);
  values.push(req.user.id);

  db.run(`
    UPDATE users SET ${setClause}, updated_at = CURRENT_TIMESTAMP 
    WHERE id = ?
  `, values, function(err) {
    if (err) {
      return res.status(500).json({ message: 'Failed to update profile' });
    }

    res.json({ message: 'Profile updated successfully' });
  });
});

// Change password
router.put('/password', [
  authenticateToken,
  body('currentPassword').notEmpty(),
  body('newPassword').isLength({ min: 6 })
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      message: 'Validation failed', 
      errors: errors.array() 
    });
  }

  const { currentPassword, newPassword } = req.body;

  try {
    // Get current user with password
    db.get('SELECT password FROM users WHERE id = ?', [req.user.id], async (err, user) => {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Verify current password
      const isValidPassword = await bcrypt.compare(currentPassword, user.password);
      if (!isValidPassword) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }

      // Hash new password
      const hashedNewPassword = await bcrypt.hash(newPassword, 10);

      // Update password
      db.run(
        'UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [hashedNewPassword, req.user.id],
        function(err) {
          if (err) {
            return res.status(500).json({ message: 'Failed to update password' });
          }

          res.json({ message: 'Password updated successfully' });
        }
      );
    });
  } catch (error) {
    console.error('Password change error:', error);
    res.status(500).json({ message: 'Failed to change password' });
  }
});

// Get user stats
router.get('/stats', authenticateToken, (req, res) => {
  if (req.user.role === 'shopkeeper') {
    // Shopkeeper stats
    db.get(`
      SELECT 
        COUNT(*) as total_products,
        SUM(CASE WHEN quantity <= low_stock_threshold THEN 1 ELSE 0 END) as low_stock_items
      FROM products 
      WHERE shopkeeper_id = ?
    `, [req.user.id], (err, productStats) => {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }

      const stats = {
        totalProducts: productStats.total_products || 0,
        lowStockItems: productStats.low_stock_items || 0,
        totalSales: 12450, // Mock data
        totalOrders: 89, // Mock data
        customerRating: 4.8 // Mock data
      };

      res.json({ stats });
    });
  } else {
    // Customer stats
    const stats = {
      ordersPlaced: 23, // Mock data
      favoriteShops: 8, // Mock data
      totalSpent: 456, // Mock data
      reviewsWritten: 12 // Mock data
    };

    res.json({ stats });
  }
});

// Delete account
router.delete('/account', authenticateToken, (req, res) => {
  db.run('DELETE FROM users WHERE id = ?', [req.user.id], function(err) {
    if (err) {
      return res.status(500).json({ message: 'Failed to delete account' });
    }

    res.json({ message: 'Account deleted successfully' });
  });
});

module.exports = router;