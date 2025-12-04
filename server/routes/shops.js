const express = require('express');
const { body, validationResult } = require('express-validator');
const database = require('../config/database');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

const router = express.Router();
const db = database.getDb();

// Get all shops (public)
router.get('/', (req, res) => {
  const { search, limit = 20, offset = 0 } = req.query;
  
  let query = `
    SELECT s.*, u.name as owner_name, u.phone as owner_phone
    FROM shops s 
    LEFT JOIN users u ON s.owner_id = u.id
  `;
  const params = [];

  if (search) {
    query += ' WHERE (s.name LIKE ? OR s.description LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  query += ' ORDER BY s.rating DESC, s.created_at DESC LIMIT ? OFFSET ?';
  params.push(parseInt(limit), parseInt(offset));

  db.all(query, params, (err, shops) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }

    res.json({ shops });
  });
});

// Get shop by ID with products
router.get('/:id', (req, res) => {
  const { id } = req.params;

  // Get shop details
  db.get(`
    SELECT s.*, u.name as owner_name, u.phone as owner_phone, u.email as owner_email
    FROM shops s 
    LEFT JOIN users u ON s.owner_id = u.id 
    WHERE s.id = ?
  `, [id], (err, shop) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }

    if (!shop) {
      return res.status(404).json({ message: 'Shop not found' });
    }

    // Get shop products
    db.all(`
      SELECT * FROM products 
      WHERE shop_id = ? AND quantity > 0 
      ORDER BY created_at DESC
    `, [id], (err, products) => {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }

      res.json({ 
        shop: {
          ...shop,
          products
        }
      });
    });
  });
});

// Get my shop (shopkeeper only)
router.get('/my/shop', authenticateToken, authorizeRole(['shopkeeper']), (req, res) => {
  db.get('SELECT * FROM shops WHERE owner_id = ?', [req.user.id], (err, shop) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }

    if (!shop) {
      return res.status(404).json({ message: 'Shop not found' });
    }

    // Get shop products
    db.all('SELECT * FROM products WHERE shop_id = ? ORDER BY created_at DESC', [shop.id], (err, products) => {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }

      res.json({ 
        shop: {
          ...shop,
          products
        }
      });
    });
  });
});

// Update shop (shopkeeper only)
router.put('/my/shop', [
  authenticateToken,
  authorizeRole(['shopkeeper']),
  body('name').optional().trim().isLength({ min: 2 }),
  body('description').optional().trim().isLength({ min: 10 }),
  body('phone').optional().trim(),
  body('address').optional().trim(),
  body('hours').optional().trim()
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      message: 'Validation failed', 
      errors: errors.array() 
    });
  }

  const updates = req.body;
  const fields = Object.keys(updates).filter(key => updates[key] !== undefined);
  
  if (fields.length === 0) {
    return res.status(400).json({ message: 'No valid fields to update' });
  }

  const setClause = fields.map(field => `${field} = ?`).join(', ');
  const values = fields.map(field => updates[field]);
  values.push(req.user.id);

  db.run(`
    UPDATE shops SET ${setClause}, updated_at = CURRENT_TIMESTAMP 
    WHERE owner_id = ?
  `, values, function(err) {
    if (err) {
      return res.status(500).json({ message: 'Failed to update shop' });
    }

    if (this.changes === 0) {
      return res.status(404).json({ message: 'Shop not found' });
    }

    res.json({ message: 'Shop updated successfully' });
  });
});

// Get shop analytics (shopkeeper only)
router.get('/my/analytics', authenticateToken, authorizeRole(['shopkeeper']), (req, res) => {
  const shopkeeperId = req.user.id;

  // Get basic stats
  db.get(`
    SELECT 
      COUNT(*) as total_products,
      SUM(CASE WHEN quantity <= low_stock_threshold THEN 1 ELSE 0 END) as low_stock_items,
      AVG(price) as avg_price
    FROM products 
    WHERE shopkeeper_id = ?
  `, [shopkeeperId], (err, stats) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }

    // Get orders stats (mock data for now)
    const analytics = {
      totalProducts: stats.total_products || 0,
      lowStockItems: stats.low_stock_items || 0,
      averagePrice: Math.round(stats.avg_price || 0),
      totalOrders: 89, // Mock data
      monthlyRevenue: 12450, // Mock data
      customerRating: 4.8 // Mock data
    };

    res.json({ analytics });
  });
});

module.exports = router;