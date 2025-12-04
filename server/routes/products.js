const express = require('express');
const { body, validationResult } = require('express-validator');
const database = require('../config/database');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

const router = express.Router();
const db = database.getDb();

// Get all products (public)
router.get('/', (req, res) => {
  const { category, shopId, search, limit = 50, offset = 0 } = req.query;
  
  let query = `
    SELECT p.*, u.name as shopkeeper_name, s.name as shop_name 
    FROM products p 
    LEFT JOIN users u ON p.shopkeeper_id = u.id 
    LEFT JOIN shops s ON p.shop_id = s.id 
    WHERE p.quantity > 0
  `;
  const params = [];

  if (category) {
    query += ' AND p.category = ?';
    params.push(category);
  }

  if (shopId) {
    query += ' AND p.shop_id = ?';
    params.push(shopId);
  }

  if (search) {
    query += ' AND (p.name LIKE ? OR p.description LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
  params.push(parseInt(limit), parseInt(offset));

  db.all(query, params, (err, products) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }

    res.json({ products });
  });
});

// Get product by ID
router.get('/:id', (req, res) => {
  const { id } = req.params;

  db.get(`
    SELECT p.*, u.name as shopkeeper_name, s.name as shop_name, s.phone as shop_phone, s.address as shop_address
    FROM products p 
    LEFT JOIN users u ON p.shopkeeper_id = u.id 
    LEFT JOIN shops s ON p.shop_id = s.id 
    WHERE p.id = ?
  `, [id], (err, product) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ product });
  });
});

// Get products by shopkeeper (authenticated)
router.get('/my/products', authenticateToken, authorizeRole(['shopkeeper']), (req, res) => {
  db.all(
    'SELECT * FROM products WHERE shopkeeper_id = ? ORDER BY created_at DESC',
    [req.user.id],
    (err, products) => {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }

      res.json({ products });
    }
  );
});

// Create product (shopkeeper only)
router.post('/', [
  authenticateToken,
  authorizeRole(['shopkeeper']),
  body('name').trim().isLength({ min: 2 }),
  body('description').trim().isLength({ min: 10 }),
  body('price').isFloat({ min: 0 }),
  body('quantity').isInt({ min: 0 }),
  body('category').trim().isLength({ min: 2 }),
  body('lowStockThreshold').isInt({ min: 0 })
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      message: 'Validation failed', 
      errors: errors.array() 
    });
  }

  const { name, description, price, quantity, category, lowStockThreshold, image } = req.body;

  // Get user's shop
  db.get('SELECT id FROM shops WHERE owner_id = ?', [req.user.id], (err, shop) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }

    const shopId = shop ? shop.id : null;

    db.run(`
      INSERT INTO products (name, description, price, quantity, category, low_stock_threshold, image, shopkeeper_id, shop_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [name, description, price, quantity, category, lowStockThreshold, image, req.user.id, shopId], 
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Failed to create product' });
      }

      // Update shop's total products count
      if (shopId) {
        db.run('UPDATE shops SET total_products = total_products + 1 WHERE id = ?', [shopId]);
      }

      // Check if low stock notification needed
      if (quantity <= lowStockThreshold) {
        db.run(`
          INSERT INTO notifications (user_id, title, message, type)
          VALUES (?, ?, ?, ?)
        `, [req.user.id, 'Low Stock Alert', `${name} is running low (${quantity} units remaining)`, 'low_stock']);
      }

      res.status(201).json({ 
        message: 'Product created successfully',
        productId: this.lastID 
      });
    });
  });
});

// Update product (shopkeeper only)
router.put('/:id', [
  authenticateToken,
  authorizeRole(['shopkeeper']),
  body('name').optional().trim().isLength({ min: 2 }),
  body('description').optional().trim().isLength({ min: 10 }),
  body('price').optional().isFloat({ min: 0 }),
  body('quantity').optional().isInt({ min: 0 }),
  body('category').optional().trim().isLength({ min: 2 }),
  body('lowStockThreshold').optional().isInt({ min: 0 })
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      message: 'Validation failed', 
      errors: errors.array() 
    });
  }

  const { id } = req.params;
  const updates = req.body;

  // Check if product belongs to user
  db.get('SELECT * FROM products WHERE id = ? AND shopkeeper_id = ?', [id, req.user.id], (err, product) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }

    if (!product) {
      return res.status(404).json({ message: 'Product not found or unauthorized' });
    }

    // Build update query
    const fields = Object.keys(updates).filter(key => updates[key] !== undefined);
    if (fields.length === 0) {
      return res.status(400).json({ message: 'No valid fields to update' });
    }

    const setClause = fields.map(field => `${field} = ?`).join(', ');
    const values = fields.map(field => updates[field]);
    values.push(id, req.user.id);

    db.run(`
      UPDATE products SET ${setClause}, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ? AND shopkeeper_id = ?
    `, values, function(err) {
      if (err) {
        return res.status(500).json({ message: 'Failed to update product' });
      }

      // Check for low stock after update
      if (updates.quantity !== undefined && updates.quantity <= (updates.lowStockThreshold || product.low_stock_threshold)) {
        db.run(`
          INSERT INTO notifications (user_id, title, message, type)
          VALUES (?, ?, ?, ?)
        `, [req.user.id, 'Low Stock Alert', `${product.name} is running low (${updates.quantity} units remaining)`, 'low_stock']);
      }

      res.json({ message: 'Product updated successfully' });
    });
  });
});

// Delete product (shopkeeper only)
router.delete('/:id', authenticateToken, authorizeRole(['shopkeeper']), (req, res) => {
  const { id } = req.params;

  db.get('SELECT shop_id FROM products WHERE id = ? AND shopkeeper_id = ?', [id, req.user.id], (err, product) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }

    if (!product) {
      return res.status(404).json({ message: 'Product not found or unauthorized' });
    }

    db.run('DELETE FROM products WHERE id = ? AND shopkeeper_id = ?', [id, req.user.id], function(err) {
      if (err) {
        return res.status(500).json({ message: 'Failed to delete product' });
      }

      // Update shop's total products count
      if (product.shop_id) {
        db.run('UPDATE shops SET total_products = total_products - 1 WHERE id = ?', [product.shop_id]);
      }

      res.json({ message: 'Product deleted successfully' });
    });
  });
});

// Get product categories
router.get('/categories/list', (req, res) => {
  db.all('SELECT DISTINCT category FROM products ORDER BY category', (err, rows) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }

    const categories = rows.map(row => row.category);
    res.json({ categories });
  });
});

module.exports = router;