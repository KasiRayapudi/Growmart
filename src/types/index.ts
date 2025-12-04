export interface User {
  id: string;
  email: string;
  name: string;
  role: 'shopkeeper' | 'customer';
  avatar?: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  image: string;
  shopkeeperId: string;
  shopName: string;
  category: string;
  lowStockThreshold: number;
  createdAt: string;
  updatedAt: string;
}

export interface Shop {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  image: string;
  rating: number;
  totalProducts: number;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'low_stock' | 'price_update' | 'order' | 'general';
  read: boolean;
  createdAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  productId?: string;
  createdAt: string;
}

export interface Analytics {
  totalRevenue: number;
  totalOrders: number;
  bestSellingProducts: Product[];
  monthlyProfit: number;
  monthlyLoss: number;
}