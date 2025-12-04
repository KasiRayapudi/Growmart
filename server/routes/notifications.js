const express = require('express');
const database = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
const db = database.getDb();

// Get user notifications
router.get('/', authenticateToken, (req, res) => {
  const { limit = 50, offset = 0, unread_only = false } = req.query;
  
  let query = 'SELECT * FROM notifications WHERE user_id = ?';
  const params = [req.user.id];

  if (unread_only === 'true') {
    query += ' AND read = FALSE';
  }

  query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(parseInt(limit), parseInt(offset));

  db.all(query, params, (err, notifications) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }

    res.json({ notifications });
  });
});

// Mark notification as read
router.put('/:id/read', authenticateToken, (req, res) => {
  const { id } = req.params;

  db.run(
    'UPDATE notifications SET read = TRUE WHERE id = ? AND user_id = ?',
    [id, req.user.id],
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ message: 'Notification not found' });
      }

      res.json({ message: 'Notification marked as read' });
    }
  );
});

// Mark all notifications as read
router.put('/read-all', authenticateToken, (req, res) => {
  db.run(
    'UPDATE notifications SET read = TRUE WHERE user_id = ? AND read = FALSE',
    [req.user.id],
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }

      res.json({ 
        message: 'All notifications marked as read',
        updated: this.changes 
      });
    }
  );
});

// Delete notification
router.delete('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;

  db.run(
    'DELETE FROM notifications WHERE id = ? AND user_id = ?',
    [id, req.user.id],
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ message: 'Notification not found' });
      }

      res.json({ message: 'Notification deleted' });
    }
  );
});

// Get notification counts
router.get('/counts', authenticateToken, (req, res) => {
  db.get(`
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN read = FALSE THEN 1 ELSE 0 END) as unread,
      SUM(CASE WHEN type = 'low_stock' AND read = FALSE THEN 1 ELSE 0 END) as low_stock_unread,
      SUM(CASE WHEN type = 'order' AND read = FALSE THEN 1 ELSE 0 END) as order_unread
    FROM notifications 
    WHERE user_id = ?
  `, [req.user.id], (err, counts) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }

    res.json({ counts });
  });
});

// Create notification (internal use)
router.post('/', authenticateToken, (req, res) => {
  const { title, message, type = 'general', user_id } = req.body;
  
  // Only allow creating notifications for yourself or if you're admin
  const targetUserId = user_id || req.user.id;
  
  if (targetUserId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Cannot create notifications for other users' });
  }

  db.run(`
    INSERT INTO notifications (user_id, title, message, type)
    VALUES (?, ?, ?, ?)
  `, [targetUserId, title, message, type], function(err) {
    if (err) {
      return res.status(500).json({ message: 'Failed to create notification' });
    }

    res.status(201).json({ 
      message: 'Notification created',
      notificationId: this.lastID 
    });
  });
});

module.exports = router;