import React, { useState, useEffect } from 'react';
import { ArrowLeft, Star, MapPin, MessageCircle, Grid2x2 as Grid, List, Filter } from 'lucide-react';
import { Product, Shop } from '../../types';
import { shopsAPI, productsAPI } from '../../services/api';

interface ShopProfileProps {
  shopId: string;
  onBack: () => void;
  onProductSelect: (productId: string) => void;
}

const ShopProfile: React.FC<ShopProfileProps> = ({ shopId, onBack, onProductSelect }) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [shop, setShop] = useState<Shop | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const categories = [
    { id: 'all', name: 'All Products' },
    { id: 'vegetables', name: 'Vegetables' },
    { id: 'fruits', name: 'Fruits' },
    { id: 'herbs', name: 'Herbs' },
  ];

  useEffect(() => {
    fetchShopData();
  }, [shopId]);

  const fetchShopData = async () => {
    try {
      setLoading(true);
      
      // Fetch shop details
      const shopResponse = await shopsAPI.getById(shopId);
      setShop(shopResponse.shop);
      
      // Fetch shop products
      const productsResponse = await productsAPI.getByShop(shopId);
      setProducts(productsResponse.products);
      
    } catch (error) {
      console.error('Error fetching shop data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = selectedCategory === 'all' 
    ? products 
    : products.filter(product => product.category.toLowerCase() === selectedCategory);

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-center h-64">
          <div className="w-16 h-16 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="p-6 text-center">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Shop not found</h2>
        <button
          onClick={onBack}
          className="text-green-600 hover:text-green-700 font-medium"
        >
          Go back to shops
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <button
          onClick={onBack}
          className="p-2 hover:bg-gray-100 rounded-lg transition-all duration-200 transform hover:scale-110"
        >
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Shop Profile</h1>
      </div>

      {/* Shop Info */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-300">
        <div className="relative h-64">
          <img
            src={shop.image}
            alt={shop.name}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-black bg-opacity-40 flex items-end">
            <div className="p-6 text-white">
              <h2 className="text-3xl font-bold mb-2">{shop.name}</h2>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-1">
                  <Star className="w-5 h-5 text-yellow-400 fill-current" />
                  <span className="font-medium">{shop.rating}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <MapPin className="w-5 h-5" />
                  <span>2.3 km away</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6">
          <p className="text-gray-600 mb-4">{shop.description}</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Contact Information</h4>
              <p className="text-sm text-gray-600 mb-1">Owner: Shop Owner</p>
              <p className="text-sm text-gray-600 mb-1">Phone: +91 98765 43210</p>
              <p className="text-sm text-gray-600">Location: Local Market Area</p>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Store Hours</h4>
              <p className="text-sm text-gray-600">Mon-Sat: 8AM-6PM, Sun: 9AM-4PM</p>
              <p className="text-sm text-green-600 font-medium mt-2">Open Now</p>
            </div>
          </div>

          <button className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-all duration-200 transform hover:scale-105 flex items-center space-x-2">
            <MessageCircle className="w-5 h-5" />
            <span>Message Shop Owner</span>
          </button>
        </div>
      </div>

      {/* Products Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow duration-300">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-900">Products ({products.length})</h3>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-all duration-200 transform hover:scale-110 ${viewMode === 'grid' ? 'bg-green-100 text-green-600' : 'text-gray-400 hover:text-gray-600'}`}
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-all duration-200 transform hover:scale-110 ${viewMode === 'list' ? 'bg-green-100 text-green-600' : 'text-gray-400 hover:text-gray-600'}`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        <div className={viewMode === 'grid' 
          ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
          : 'space-y-4'
        }>
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              onClick={() => onProductSelect(product.id)}
              className={`bg-gray-50 rounded-lg overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer transform hover:scale-105 ${
                viewMode === 'list' ? 'flex' : ''
              }`}
            >
              <img
                src={product.image}
                alt={product.name}
                className={viewMode === 'list' 
                  ? 'w-24 h-24 object-cover flex-shrink-0 hover:scale-110 transition-transform duration-300'
                  : 'w-full h-40 object-cover hover:scale-110 transition-transform duration-300'
                }
              />
              <div className="p-4 flex-1">
                <h4 className="font-medium text-gray-900 mb-1">{product.name}</h4>
                <p className="text-sm text-gray-600 mb-2">{product.description}</p>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-green-600">₹{product.price}</span>
                  <span className="text-sm text-gray-500">{product.quantity} available</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
            <p className="text-gray-500">This shop doesn't have any products in the selected category</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShopProfile;