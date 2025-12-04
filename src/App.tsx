import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginForm from './components/Auth/LoginForm';
import Navbar from './components/Layout/Navbar';
import Dashboard from './components/Shopkeeper/Dashboard';
import ProductManagement from './components/Shopkeeper/ProductManagement';
import LandingPage from './components/Customer/LandingPage';
import ShopsList from './components/Customer/ShopsList';
import ShopProfile from './components/Customer/ShopProfile';
import NotificationsPanel from './components/Common/NotificationsPanel';
import UserProfile from './components/Common/UserProfile';
import NotificationToast from './components/Common/NotificationToast';
import AIChatbot from './components/Common/AIChatbot';

const AppContent: React.FC = () => {
  const { user, loading, authMessage, clearAuthMessage } = useAuth();
  const [activeTab, setActiveTab] = useState('home');
  const [selectedShop, setSelectedShop] = useState<string | null>(null);
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginForm />;
  }

  const renderContent = () => {
    if (selectedShop) {
      return (
        <ShopProfile
          shopId={selectedShop}
          onBack={() => setSelectedShop(null)}
          onProductSelect={(productId) => {
            // Handle product selection
            console.log('Selected product:', productId);
          }}
        />
      );
    }

    switch (activeTab) {
      case 'home':
        if (user.role === 'shopkeeper') {
          return <Dashboard />;
        } else {
          return <LandingPage />;
        }
      case 'shops':
        if (user.role === 'shopkeeper') {
          return <ProductManagement />;
        } else {
          return <ShopsList onShopSelect={setSelectedShop} />;
        }
      case 'notifications':
        return <NotificationsPanel />;
      case 'profile':
        return <UserProfile />;
      default:
        return user.role === 'shopkeeper' ? <Dashboard /> : <LandingPage />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Show login success notification */}
      {authMessage && authMessage.type === 'success' && user && (
        <NotificationToast
          message={authMessage.message}
          type="success"
          onClose={clearAuthMessage}
        />
      )}
      
      <Navbar 
        activeTab={activeTab} 
        onTabChange={setActiveTab}
        onOpenAI={() => setIsAIChatOpen(true)}
      />
      <main className="max-w-7xl mx-auto px-4 py-6">
        {renderContent()}
      </main>
      
      <AIChatbot 
        isOpen={isAIChatOpen}
        onClose={() => setIsAIChatOpen(false)}
      />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;