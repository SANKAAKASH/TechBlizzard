import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { generateRecommendations } from '../utils/recommendations';
import { getLoyaltyTier } from '../utils/rewards';
import ProductCard from '../components/ProductCard';
import productsData from '../data/products.json';
import {
  Award,
  ShoppingBag,
  TrendingUp,
  Star,
  ArrowRight,
  Zap,
  Users,
  Target
} from 'lucide-react';

const Home: React.FC = () => {
  const { user } = useAuth();
  const { items } = useCart();

  if (!user) return null;

  const recommendations = generateRecommendations(user);
  const loyaltyTier = getLoyaltyTier(user.purchase_frequency_per_year);
  const cartItemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const stats = [
    {
      icon: Award,
      label: 'Reward Points',
      value: user.reward_points.toLocaleString(),
      color: 'text-red-600',
      bgColor: 'bg-red-100',
    },
    {
      icon: ShoppingBag,
      label: 'Products Owned',
      value: user.purchased_products.length,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      icon: TrendingUp,
      label: 'Purchases/Year',
      value: user.purchase_frequency_per_year,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      icon: Star,
      label: 'Loyalty Tier',
      value: loyaltyTier,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Welcome Hero Section */}
      <div className="bg-gradient-to-r from-red-600 to-red-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2">
                Welcome back, {user.username}!
              </h1>
              <p className="text-red-100 text-lg">
                Your professional HVAC solutions dashboard
              </p>
            </div>
            <div className="hidden md:block">
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <div className="text-2xl font-bold">{user.reward_points}</div>
                  <div className="text-red-200">Reward Points</div>
                </div>
                <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                  <Award className="h-8 w-8" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          {stats.map(({ icon: Icon, label, value, color, bgColor }) => (
            <div
              key={label}
              className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow duration-200"
            >
              <div className={`${bgColor} ${color} w-12 h-12 rounded-lg flex items-center justify-center mb-4`}>
                <Icon className="h-6 w-6" />
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
              <div className="text-sm text-gray-600">{label}</div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Link
            to="/products"
            className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-all duration-200 hover:-translate-y-1 group"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Browse Products</h3>
                <p className="text-gray-600">Explore our complete HVAC catalog</p>
              </div>
              <div className="text-red-600 group-hover:translate-x-1 transition-transform duration-200">
                <ArrowRight className="h-6 w-6" />
              </div>
            </div>
          </Link>

          <Link
            to="/cart"
            className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-all duration-200 hover:-translate-y-1 group"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  View Cart
                  {cartItemCount > 0 && (
                    <span className="ml-2 bg-red-600 text-white text-xs px-2 py-1 rounded-full">
                      {cartItemCount}
                    </span>
                  )}
                </h3>
                <p className="text-gray-600">Review and checkout your items</p>
              </div>
              <div className="text-red-600 group-hover:translate-x-1 transition-transform duration-200">
                <ArrowRight className="h-6 w-6" />
              </div>
            </div>
          </Link>

          <Link
            to="/history"
            className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-all duration-200 hover:-translate-y-1 group"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Purchase History</h3>
                <p className="text-gray-600">View your past orders and products</p>
              </div>
              <div className="text-red-600 group-hover:translate-x-1 transition-transform duration-200">
                <ArrowRight className="h-6 w-6" />
              </div>
            </div>
          </Link>
        </div>

        {/* Personalized Recommendations */}
        {recommendations.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
                  <Target className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Recommended for You</h2>
                  <p className="text-gray-600">
                    Based on your purchase history and preferences
                  </p>
                </div>
              </div>
              <Link
                to="/products"
                className="text-red-600 hover:text-red-700 font-medium flex items-center space-x-1"
              >
                <span>View All</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendations.slice(0, 3).map((productName) => {
                const product = productsData[productName];
                if (!product) return null;

                return (
                  <ProductCard
                    key={productName}
                    name={productName}
                    price={product.price}
                    description={product.description}
                    image={product.image}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Loyalty Benefits */}
        <div className="bg-gradient-to-r from-red-50 to-red-100 rounded-2xl p-8 border border-red-200">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center">
                  <Zap className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    {loyaltyTier} Member Benefits
                  </h3>
                  <p className="text-gray-600">
                    {user.purchase_frequency_per_year} purchases this year
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-white rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Award className="h-5 w-5 text-red-600" />
                    <span className="font-semibold text-gray-900">Reward Multiplier</span>
                  </div>
                  <p className="text-gray-600 text-sm">
                    Earn {Math.floor(10 * (1 + user.purchase_frequency_per_year / 10))} points per purchase
                  </p>
                </div>
                
                <div className="bg-white rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Users className="h-5 w-5 text-red-600" />
                    <span className="font-semibold text-gray-900">Exclusive Access</span>
                  </div>
                  <p className="text-gray-600 text-sm">
                    Priority support and early product access
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;