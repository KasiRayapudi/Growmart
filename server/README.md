# GrowMart Backend API

A comprehensive Node.js backend for the GrowMart marketplace platform.

## 🚀 Features

- **Authentication & Authorization**: JWT-based auth with role-based access control
- **User Management**: Registration, login, profile management
- **Product Management**: CRUD operations for products with image uploads
- **Shop Management**: Shop profiles and analytics
- **Notifications**: Real-time notification system
- **File Uploads**: Image upload with validation and storage
- **Security**: Rate limiting, CORS, helmet protection
- **Database**: SQLite with proper relationships and constraints

## 📋 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `PUT /api/users/password` - Change password
- `GET /api/users/stats` - Get user statistics
- `DELETE /api/users/account` - Delete account

### Products
- `GET /api/products` - Get all products (public)
- `GET /api/products/:id` - Get product by ID
- `GET /api/products/my/products` - Get shopkeeper's products
- `POST /api/products` - Create product (shopkeeper only)
- `PUT /api/products/:id` - Update product (shopkeeper only)
- `DELETE /api/products/:id` - Delete product (shopkeeper only)
- `GET /api/products/categories/list` - Get product categories

### Shops
- `GET /api/shops` - Get all shops
- `GET /api/shops/:id` - Get shop by ID with products
- `GET /api/shops/my/shop` - Get shopkeeper's shop
- `PUT /api/shops/my/shop` - Update shop (shopkeeper only)
- `GET /api/shops/my/analytics` - Get shop analytics

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark notification as read
- `PUT /api/notifications/read-all` - Mark all notifications as read
- `DELETE /api/notifications/:id` - Delete notification
- `GET /api/notifications/counts` - Get notification counts

### File Upload
- `POST /api/upload/image` - Upload single image
- `POST /api/upload/images` - Upload multiple images
- `DELETE /api/upload/image/:filename` - Delete uploaded image

## 🛠️ Installation

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp .env.example .env
```

3. Update environment variables in `.env`

4. Start the server:
```bash
# Development
npm run dev

# Production
npm start
```

## 🔧 Environment Variables

```env
PORT=3001
NODE_ENV=development
JWT_SECRET=your-super-secret-jwt-key
FRONTEND_URL=http://localhost:5173
DATABASE_PATH=./database/growmart.db
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads
```

## 📊 Database Schema

### Users
- id, email, password, name, role, phone, address, avatar, timestamps

### Shops
- id, name, description, owner_id, image, rating, total_products, contact info, timestamps

### Products
- id, name, description, price, quantity, image, category, low_stock_threshold, shopkeeper_id, shop_id, timestamps

### Notifications
- id, user_id, title, message, type, read, created_at

### Orders & Order Items
- Complete order management system

### Messages
- User-to-user messaging system

## 🔒 Security Features

- JWT authentication with 24h expiration
- Password hashing with bcrypt
- Rate limiting (100 requests per 15 minutes)
- CORS protection
- Helmet security headers
- Input validation and sanitization
- File upload restrictions (images only, 5MB max)

## 📱 Demo Accounts

**Shopkeeper:**
- Email: shop@demo.com
- Password: password123

**Customer:**
- Email: customer@demo.com
- Password: password123

## 🚀 Production Deployment

1. Set `NODE_ENV=production`
2. Use a strong `JWT_SECRET`
3. Configure proper CORS origins
4. Set up proper logging
5. Use a production database (PostgreSQL/MySQL)
6. Set up file storage (AWS S3, etc.)
7. Configure reverse proxy (Nginx)
8. Set up SSL certificates

## 📝 API Response Format

### Success Response
```json
{
  "message": "Success message",
  "data": { ... }
}
```

### Error Response
```json
{
  "message": "Error message",
  "errors": [ ... ] // For validation errors
}
```

## 🧪 Testing

Use tools like Postman or curl to test the API endpoints. All protected routes require the `Authorization: Bearer <token>` header.

## 📞 Support

For support and questions, please contact the development team.