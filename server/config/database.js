const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../database/growmart.db');

class Database {
  constructor() {
    this.db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Error opening database:', err.message);
      } else {
        console.log('📦 Connected to SQLite database');
        this.initializeTables();
      }
    });
  }

  initializeTables() {
    // Users table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        name TEXT NOT NULL,
        role TEXT CHECK(role IN ('shopkeeper', 'customer')) NOT NULL,
        phone TEXT,
        address TEXT,
        avatar TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Shops table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS shops (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        owner_id INTEGER NOT NULL,
        image TEXT,
        rating REAL DEFAULT 0,
        total_products INTEGER DEFAULT 0,
        phone TEXT,
        address TEXT,
        hours TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (owner_id) REFERENCES users (id) ON DELETE CASCADE
      )
    `);

    // Products table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        price REAL NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 0,
        image TEXT,
        category TEXT NOT NULL,
        low_stock_threshold INTEGER DEFAULT 10,
        shopkeeper_id INTEGER NOT NULL,
        shop_id INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (shopkeeper_id) REFERENCES users (id) ON DELETE CASCADE,
        FOREIGN KEY (shop_id) REFERENCES shops (id) ON DELETE SET NULL
      )
    `);

    // Notifications table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        type TEXT CHECK(type IN ('low_stock', 'price_update', 'order', 'general')) NOT NULL,
        read BOOLEAN DEFAULT FALSE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
      )
    `);

    // Orders table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_id INTEGER NOT NULL,
        shopkeeper_id INTEGER NOT NULL,
        total_amount REAL NOT NULL,
        status TEXT CHECK(status IN ('pending', 'confirmed', 'delivered', 'cancelled')) DEFAULT 'pending',
        delivery_address TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (customer_id) REFERENCES users (id) ON DELETE CASCADE,
        FOREIGN KEY (shopkeeper_id) REFERENCES users (id) ON DELETE CASCADE
      )
    `);

    // Order items table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL,
        price REAL NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE
      )
    `);

    // Messages table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sender_id INTEGER NOT NULL,
        receiver_id INTEGER NOT NULL,
        content TEXT NOT NULL,
        product_id INTEGER,
        read BOOLEAN DEFAULT FALSE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (sender_id) REFERENCES users (id) ON DELETE CASCADE,
        FOREIGN KEY (receiver_id) REFERENCES users (id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE SET NULL
      )
    `);

    console.log('✅ Database tables initialized');
    this.seedData();
  }

  seedData() {
    // Check if we already have users
    this.db.get('SELECT COUNT(*) as count FROM users', (err, row) => {
      if (err) {
        console.error('Error checking users:', err);
        return;
      }

      if (row.count === 0) {
        console.log('🌱 Seeding initial data...');
        
        // Insert demo users (passwords will be hashed in the auth route)
        const bcrypt = require('bcryptjs');
        const hashedPassword = bcrypt.hashSync('password123', 10);

        this.db.run(`
          INSERT INTO users (email, password, name, role, phone, address) VALUES
          ('shop@demo.com', ?, 'Demo Shopkeeper', 'shopkeeper', '+91 98765 43210', '123 Farm Road, Green Valley'),
          ('customer@demo.com', ?, 'Demo Customer', 'customer', '+91 87654 32109', '456 Main Street, City Center')
        `, [hashedPassword, hashedPassword]);

        // Insert demo shop
        this.db.run(`
          INSERT INTO shops (name, description, owner_id, image, rating, phone, address, hours) VALUES
          ('Green Valley Farm', 'Organic fruits and vegetables, locally grown with care', 1, 
           'https://images.pexels.com/photos/1435904/pexels-photo-1435904.jpeg?auto=compress&cs=tinysrgb&w=800',
           4.8, '+91 98765 43210', '123 Farm Road, Green Valley', 'Mon-Sat: 8AM-6PM, Sun: 9AM-4PM')
        `);

        // Insert demo products
        this.db.run(`
          INSERT INTO products (name, description, price, quantity, image, category, shopkeeper_id, shop_id) VALUES
          ('Fresh Tomatoes', 'Organic red tomatoes, perfect for salads and cooking', 299, 45, 
           'https://images.pexels.com/photos/533280/pexels-photo-533280.jpeg?auto=compress&cs=tinysrgb&w=400',
           'Vegetables', 1, 1),
          ('Organic Carrots', 'Fresh organic carrots, rich in vitamins', 189, 3, 
           'https://images.pexels.com/photos/143133/pexels-photo-143133.jpeg?auto=compress&cs=tinysrgb&w=400',
           'Vegetables', 1, 1),
          ('Green Lettuce', 'Crisp and fresh lettuce leaves', 149, 23, 
           'https://images.pexels.com/photos/1656663/pexels-photo-1656663.jpeg?auto=compress&cs=tinysrgb&w=400',
           'Vegetables', 1, 1),
          ('Red Apples', 'Sweet and juicy red apples', 329, 89, 
           'https://images.pexels.com/photos/102104/pexels-photo-102104.jpeg?auto=compress&cs=tinysrgb&w=400',
           'Fruits', 1, 1)
        `);

        console.log('✅ Demo data seeded successfully');
      }
    });
  }

  getDb() {
    return this.db;
  }

  close() {
    this.db.close((err) => {
      if (err) {
        console.error('Error closing database:', err.message);
      } else {
        console.log('📦 Database connection closed');
      }
    });
  }
}

module.exports = new Database();