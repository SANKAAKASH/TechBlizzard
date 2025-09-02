import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { 
  Home, 
  Package, 
  ShoppingCart, 
  History, 
  User, 
  LogOut,
  Award
} from 'lucide-react';

const Navigation: React.FC = () => {
  const { user, logout } = useAuth();
  const { items } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const cartItemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const getInitials = (username: string) => {
    return username.slice(0, 2).toUpperCase();
  };

  const navItems = [
    { path: '/home', icon: Home, label: 'Home' },
    { path: '/products', icon: Package, label: 'Products' },
    { path: '/cart', icon: ShoppingCart, label: 'Cart', count: cartItemCount },
    { path: '/history', icon: History, label: 'History' },
  ];

  return (
    <nav className="bg-white shadow-lg border-b-2 border-red-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/home" className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
                <Award className="h-6 w-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-gray-900">Lennox</span>
            </Link>
          </div>

          <div className="flex items-center space-x-1">
            {navItems.map(({ path, icon: Icon, label, count }) => (
              <Link
                key={path}
                to={path}
                className={`relative px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 flex items-center space-x-2 hover:bg-gray-100 ${
                  location.pathname === path
                    ? 'text-red-600 bg-red-50'
                    : 'text-gray-700 hover:text-red-600'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="hidden sm:block">{label}</span>
                {count && count > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                    {count}
                  </span>
                )}
              </Link>
            ))}
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center">
                  <span className="text-xs font-semibold text-white">
                    {user ? getInitials(user.username) : 'GU'}
                  </span>
                </div>
                <div className="hidden sm:block">
                  <div className="text-sm font-semibold text-gray-900">
                    {user?.username}
                  </div>
                  <div className="text-xs text-red-600 font-medium">
                    {user?.reward_points || 0} points
                  </div>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 text-gray-700 hover:text-red-600 hover:bg-gray-100 rounded-md transition-colors duration-200"
                title="Logout"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;