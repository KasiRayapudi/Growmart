import React, { useState, useEffect } from 'react';
import { Package, TrendingUp, AlertTriangle, DollarSign, ShoppingCart, Users } from 'lucide-react';
import { shopsAPI, productsAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

interface Analytics {
  totalProducts: number;
  monthlyRevenue: number;
  totalOrders: number;
  lowStockItems: number;
}

interface Product {
  id: string;
  name: string;
  quantity: number;
  price: number;
  lowStockThreshold: number;
}

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<Analytics>({
    totalProducts: 0,
    monthlyRevenue: 0,
    totalOrders: 0,
    lowStockItems: 0,
  });
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch analytics data
        const analyticsResponse = await shopsAPI.getAnalytics();
        setAnalytics(analyticsResponse.analytics);
        
        // Fetch recent products
        const productsResponse = await productsAPI.getAll();
        setRecentProducts(productsResponse.products.slice(0, 4));
        
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.role === 'shopkeeper') {
      fetchDashboardData();
    }
  }, [user]);

  const stats = [
    {
      title: 'Total Products',
      value: analytics.totalProducts.toString(),
      change: '+12%',
      icon: Package,
      color: 'bg-blue-500',
    },
    {
      title: 'Monthly Revenue',
      value: `₹${analytics.monthlyRevenue.toLocaleString()}`,
      change: '+8.2%',
      icon: DollarSign,
      color: 'bg-green-500',
    },
    {
      title: 'Total Orders',
      value: analytics.totalOrders.toString(),
      change: '+15%',
      icon: ShoppingCart,
      color: 'bg-purple-500',
    },
    {
      title: 'Low Stock Items',
      value: analytics.lowStockItems.toString(),
      change: '-3',
      icon: AlertTriangle,
      color: 'bg-red-500',
    },
  ];

  const getStockStatus = (product: Product) => {
    if (product.quantity === 0) return 'Out of Stock';
    if (product.quantity <= product.lowStockThreshold) return 'Low Stock';
    return 'In Stock';
  };

  const getStockStatusColor = (product: Product) => {
    if (product.quantity === 0) return 'bg-red-100 text-red-800';
    if (product.quantity <= product.lowStockThreshold) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-center h-64">
          <div className="w-16 h-16 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
        <div className="text-sm text-gray-500">
          Last updated: {new Date().toLocaleDateString()}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-slide-up">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-lg hover:scale-105 transition-all duration-300 cursor-pointer">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                  <p className="text-sm text-green-600 mt-1">{stat.change} from last month</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg transform hover:rotate-12 transition-transform duration-300`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Products */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900">Inventory Status</h2>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {recentProducts.map((product) => (
              <div key={product.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 cursor-pointer">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center hover:bg-green-200 transition-colors duration-200">
                    <Package className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{product.name}</h3>
                    <p className="text-sm text-gray-500">Stock: {product.quantity} units</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">₹{product.price}</p>
                  <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStockStatusColor(product)}`}>
                    {getStockStatus(product)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-slide-up">
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white hover:from-green-600 hover:to-green-700 transition-all duration-300 transform hover:scale-105">
          <h3 className="text-lg font-semibold mb-2">Add New Product</h3>
          <p className="text-green-100 mb-4">Expand your inventory with new items</p>
          <button className="bg-white text-green-600 px-4 py-2 rounded-lg font-medium hover:bg-green-50 transition-all duration-200 transform hover:scale-105">
            Add Product
          </button>
        </div>
        
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white hover:from-blue-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105">
          <h3 className="text-lg font-semibold mb-2">View Analytics</h3>
          <p className="text-blue-100 mb-4">Check your sales performance</p>
          <button className="bg-white text-blue-600 px-4 py-2 rounded-lg font-medium hover:bg-blue-50 transition-all duration-200 transform hover:scale-105">
            View Reports
          </button>
        </div>
        
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white hover:from-purple-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105">
          <h3 className="text-lg font-semibold mb-2">Customer Messages</h3>
          <p className="text-purple-100 mb-4">Respond to customer inquiries</p>
          <button className="bg-white text-purple-600 px-4 py-2 rounded-lg font-medium hover:bg-purple-50 transition-all duration-200 transform hover:scale-105">
            View Messages
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;