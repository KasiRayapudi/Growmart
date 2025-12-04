import React from 'react';
import { Home, Store, Bell, User, LogOut, Bot } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import NotificationToast from '../Common/NotificationToast';

interface NavbarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onOpenAI: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ activeTab, onTabChange, onOpenAI }) => {
  const { user, logout, authMessage } = useAuth();

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'shops', label: 'Shops', icon: Store },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <>
      {authMessage && authMessage.type === 'success' && (
        <NotificationToast
          message={authMessage.message}
          type="success"
        />
      )}
      <nav className="bg-white shadow-lg border-b-2 border-green-100">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-green-600 rounded-lg flex items-center justify-center">
              <Store className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-green-800">GrowMart</span>
          </div>

          <div className="flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                    activeTab === item.id
                      ? 'bg-green-100 text-green-800'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="hidden md:block">{item.label}</span>
                </button>
              );
            })}
            
            <button
              onClick={onOpenAI}
              className="flex items-center space-x-2 px-4 py-2 rounded-lg text-purple-600 hover:bg-purple-50 transition-colors"
              title="AI Assistant"
            >
              <Bot className="w-5 h-5" />
              <span className="hidden md:block">AI Assistant</span>
            </button>
            
            <button
              onClick={logout}
              className="flex items-center space-x-2 px-4 py-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors ml-4"
            >
              <LogOut className="w-5 h-5" />
              <span className="hidden md:block">Logout</span>
            </button>
          </div>
        </div>
      </div>
      </nav>
    </>
  );
};

export default Navbar;