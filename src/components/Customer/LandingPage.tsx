import React from 'react';
import { Search, TrendingUp, Star, MapPin, Clock } from 'lucide-react';

const LandingPage: React.FC = () => {
  const featuredShops = [
    {
      id: '1',
      name: 'Green Valley Farm',
      image: 'https://images.pexels.com/photos/1435904/pexels-photo-1435904.jpeg?auto=compress&cs=tinysrgb&w=400',
      rating: 4.8,
      products: 156,
      category: 'Organic Produce',
      distance: '2.3 km',
    },
    {
      id: '2',
      name: 'Fresh Market Co.',
      image: 'https://images.pexels.com/photos/1300972/pexels-photo-1300972.jpeg?auto=compress&cs=tinysrgb&w=400',
      rating: 4.6,
      products: 89,
      category: 'Groceries',
      distance: '1.8 km',
    },
    {
      id: '3',
      name: 'Sunrise Dairy',
      image: 'https://images.pexels.com/photos/416978/pexels-photo-416978.jpeg?auto=compress&cs=tinysrgb&w=400',
      rating: 4.9,
      products: 45,
      category: 'Dairy Products',
      distance: '3.1 km',
    },
  ];

  const trendingItems = [
    {
      name: 'Organic Tomatoes',
      price: '₹299',
      image: 'https://images.pexels.com/photos/533280/pexels-photo-533280.jpeg?auto=compress&cs=tinysrgb&w=200',
      shop: 'Green Valley Farm',
    },
    {
      name: 'Fresh Milk',
      price: '₹349',
      image: 'https://images.pexels.com/photos/416978/pexels-photo-416978.jpeg?auto=compress&cs=tinysrgb&w=200',
      shop: 'Sunrise Dairy',
    },
    {
      name: 'Whole Grain Bread',
      price: '₹499',
      image: 'https://images.pexels.com/photos/1775043/pexels-photo-1775043.jpeg?auto=compress&cs=tinysrgb&w=200',
      shop: 'Artisan Bakery',
    },
    {
      name: 'Free Range Eggs',
      price: '₹599',
      image: 'https://images.pexels.com/photos/162712/egg-white-food-protein-162712.jpeg?auto=compress&cs=tinysrgb&w=200',
      shop: 'Farm Fresh',
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-2xl p-8 text-white animate-slide-up hover:from-green-600 hover:to-green-700 transition-all duration-500">
        <div className="max-w-4xl">
          <h1 className="text-4xl font-bold mb-4">Welcome to GrowMart</h1>
          <p className="text-xl text-green-100 mb-6">
            Discover fresh, local products from trusted shopkeepers in your area. 
            Support local businesses while getting the best quality items delivered to your door.
          </p>
          
          {/* Search Bar */}
          <div className="relative max-w-md animate-bounce-subtle">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search for products, shops..."
              className="w-full pl-10 pr-4 py-3 rounded-lg text-gray-900 focus:ring-2 focus:ring-green-300 focus:outline-none transition-all duration-200 hover:shadow-lg"
            />
          </div>
        </div>
      </div>

      {/* Featured Shops */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Featured Shops</h2>
          <button className="text-green-600 hover:text-green-700 font-medium transition-all duration-200 hover:scale-105">View All</button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-slide-up">
          {featuredShops.map((shop) => (
            <div key={shop.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer transform hover:scale-105">
              <img
                src={shop.image}
                alt={shop.name}
                className="w-full h-48 object-cover hover:scale-110 transition-transform duration-300"
              />
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-gray-900">{shop.name}</h3>
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="text-sm font-medium text-gray-700">{shop.rating}</span>
                  </div>
                </div>
                
                <p className="text-sm text-gray-600 mb-3">{shop.category}</p>
                
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <div className="flex items-center space-x-1">
                    <MapPin className="w-4 h-4" />
                    <span>{shop.distance}</span>
                  </div>
                  <span>{shop.products} products</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trending Items */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-6 h-6 text-green-600" />
            <h2 className="text-2xl font-bold text-gray-900">Trending Items</h2>
          </div>
          <button className="text-green-600 hover:text-green-700 font-medium transition-all duration-200 hover:scale-105">View All</button>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-slide-up">
          {trendingItems.map((item, index) => (
            <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer transform hover:scale-105">
              <img
                src={item.image}
                alt={item.name}
                className="w-full h-32 object-cover hover:scale-110 transition-transform duration-300"
              />
              <div className="p-3">
                <h3 className="font-medium text-gray-900 text-sm mb-1">{item.name}</h3>
                <p className="text-xs text-gray-500 mb-2">{item.shop}</p>
                <p className="font-semibold text-green-600">{item.price}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow duration-300">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center hover:scale-105 transition-transform duration-300 cursor-pointer">
            <div className="text-3xl font-bold text-green-600 mb-2">500+</div>
            <p className="text-gray-600">Local Shops</p>
          </div>
          <div className="text-center hover:scale-105 transition-transform duration-300 cursor-pointer">
            <div className="text-3xl font-bold text-green-600 mb-2">10K+</div>
            <p className="text-gray-600">Products Available</p>
          </div>
          <div className="text-center hover:scale-105 transition-transform duration-300 cursor-pointer">
            <div className="text-3xl font-bold text-green-600 mb-2">50K+</div>
            <p className="text-gray-600">Happy Customers</p>
          </div>
        </div>
      </div>

      {/* AI Features Preview */}
      <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-xl p-6 hover:from-blue-100 hover:to-green-100 transition-all duration-300">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Smart Shopping Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex items-start space-x-3 hover:scale-105 transition-transform duration-300 cursor-pointer">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center hover:bg-blue-200 transition-colors duration-200">
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Daily Market Prices</h3>
              <p className="text-sm text-gray-600">Get real-time price updates powered by AI to make informed purchasing decisions.</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3 hover:scale-105 transition-transform duration-300 cursor-pointer">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center hover:bg-green-200 transition-colors duration-200">
              <Clock className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Smart Recommendations</h3>
              <p className="text-sm text-gray-600">Discover the best products and optimal shopping times based on your preferences.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;