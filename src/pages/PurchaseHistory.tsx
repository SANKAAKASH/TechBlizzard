import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getCoPurchaseSuggestions } from '../utils/recommendations';
import ProductCard from '../components/ProductCard';
import productsData from '../data/products.json';
import {
  Calendar,
  Package,
  Eye,
  ShoppingBag,
  Star,
  TrendingUp,
  Gift,
  Award
} from 'lucide-react';

const PurchaseHistory: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  if (!user) return null;

  const sortedHistory = [...user.purchase_history].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const coPurchaseSuggestions = getCoPurchaseSuggestions(user.purchased_products);
  const totalSpent = user.purchase_history.reduce((sum, purchase) => sum + purchase.price, 0);

  const handleProductClick = (productName: string) => {
    navigate(`/product/${encodeURIComponent(productName)}`);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const stats = [
    {
      icon: Package,
      label: 'Total Orders',
      value: user.purchase_history.length,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      icon: ShoppingBag,
      label: 'Total Spent',
      value: `₹${totalSpent.toLocaleString()}`,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      icon: Award,
      label: 'Reward Points',
      value: user.reward_points.toLocaleString(),
      color: 'text-red-600',
      bgColor: 'bg-red-100',
    },
    {
      icon: TrendingUp,
      label: 'Avg per Year',
      value: user.purchase_frequency_per_year,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center space-x-3">
            <Calendar className="h-8 w-8 text-red-600" />
            <h1 className="text-3xl font-bold text-gray-900">Purchase History</h1>
          </div>
          <p className="text-gray-600 mt-2">
            Track your orders and discover new products based on your preferences
          </p>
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

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Purchase History List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-md">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900">Order History</h2>
              </div>
              
              {sortedHistory.length === 0 ? (
                <div className="p-8 text-center">
                  <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No purchases yet</h3>
                  <p className="text-gray-600 mb-6">
                    Start shopping to see your purchase history here.
                  </p>
                  <button
                    onClick={() => navigate('/products')}
                    className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors duration-200"
                  >
                    Browse Products
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {sortedHistory.map((purchase, index) => (
                    <div key={`${purchase.product}-${index}`} className="p-6 hover:bg-gray-50 transition-colors duration-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                            {productsData[purchase.product] ? (
                              <img
                                src={productsData[purchase.product].image}
                                alt={purchase.product}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Package className="h-8 w-8 text-gray-400" />
                            )}
                          </div>
                          
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-1">
                              {purchase.product}
                            </h3>
                            <div className="flex items-center space-x-4 text-sm text-gray-600">
                              <span>{formatDate(purchase.date)}</span>
                              <span>₹{purchase.price.toLocaleString()}</span>
                            </div>
                            {user.purchased_products.filter(p => p === purchase.product).length > 1 && (
                              <div className="flex items-center space-x-1 mt-1">
                                <Star className="h-4 w-4 text-yellow-500 fill-current" />
                                <span className="text-xs text-yellow-600 font-medium">Repeat Purchase</span>
                              </div>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={() => handleProductClick(purchase.product)}
                          className="flex items-center space-x-2 text-red-600 hover:text-red-700 font-medium hover:bg-red-50 px-4 py-2 rounded-lg transition-all duration-200"
                        >
                          <Eye className="h-4 w-4" />
                          <span>View Details</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar - Co-purchase suggestions */}
          <div>
            {coPurchaseSuggestions.length > 0 && (
              <div className="bg-white rounded-xl shadow-md p-6 mb-6">
                <div className="flex items-center space-x-2 mb-4">
                  <Gift className="h-6 w-6 text-red-600" />
                  <h3 className="text-lg font-semibold text-gray-900">
                    Frequently Bought Together
                  </h3>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Based on your purchase history
                </p>
                <div className="space-y-4">
                  {coPurchaseSuggestions.slice(0, 3).map((productName) => {
                    const product = productsData[productName];
                    if (!product) return null;

                    return (
                      <div
                        key={productName}
                        onClick={() => handleProductClick(productName)}
                        className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors duration-200"
                      >
                        <img
                          src={product.image}
                          alt={productName}
                          className="w-12 h-12 object-cover rounded-lg flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium text-gray-900 truncate">
                            {productName}
                          </h4>
                          <p className="text-sm text-red-600 font-semibold">
                            ₹{product.price.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <button
                  onClick={() => navigate('/products')}
                  className="w-full mt-4 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors duration-200 text-sm font-medium"
                >
                  Explore More
                </button>
              </div>
            )}

            {/* Loyalty Info */}
            <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-6 border border-red-200">
              <div className="flex items-center space-x-2 mb-4">
                <Award className="h-6 w-6 text-red-600" />
                <h3 className="text-lg font-semibold text-red-900">
                  Loyalty Benefits
                </h3>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-red-700">Current Points</span>
                  <span className="text-red-900 font-bold">{user.reward_points}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-red-700">Annual Purchases</span>
                  <span className="text-red-900 font-bold">{user.purchase_frequency_per_year}</span>
                </div>
                <div className="pt-3 border-t border-red-200">
                  <p className="text-xs text-red-700">
                    Keep purchasing to unlock higher discount tiers and exclusive benefits!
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

export default PurchaseHistory;