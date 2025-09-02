import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { generateRecommendations } from '../utils/recommendations';
import { updateUserRewardPoints } from '../utils/rewards';
import ProductCard from '../components/ProductCard';
import productsData from '../data/products.json';
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Award,
  CreditCard,
  ArrowLeft,
  CheckCircle,
  Gift,
  Sparkles
} from 'lucide-react';
import toast from 'react-hot-toast';

const Cart: React.FC = () => {
  const navigate = useNavigate();
  const { items, totalAmount, totalDiscount, totalRewardPoints, updateQuantity, removeFromCart, clearCart } = useCart();
  const { user, updateUser } = useAuth();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [showCheckoutSuccess, setShowCheckoutSuccess] = useState(false);

  if (!user) return null;

  const recommendations = generateRecommendations(user);
  
  const handleQuantityChange = (productName: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(productName);
      toast.success(`${productName} removed from cart`);
    } else {
      updateQuantity(productName, newQuantity);
    }
  };

  const handleCheckout = async () => {
    if (items.length === 0) return;

    setIsCheckingOut(true);

    // Simulate checkout process
    setTimeout(() => {
      // Update user's purchase history and reward points
      const updatedUser = {
        ...user,
        purchased_products: [...user.purchased_products, ...items.map(item => item.name)],
        purchase_frequency_per_year: user.purchase_frequency_per_year + items.length,
        reward_points: user.reward_points + totalRewardPoints,
        purchase_history: [
          ...user.purchase_history,
          ...items.map(item => ({
            product: item.name,
            date: new Date().toISOString(),
            price: item.price,
          })),
        ],
      };

      updateUser(updatedUser);
      setIsCheckingOut(false);
      setShowCheckoutSuccess(true);
      clearCart();

      toast.success(
        <div>
          <div className="font-semibold">Order placed successfully!</div>
          <div className="text-sm text-gray-600">
            +{totalRewardPoints} reward points earned
          </div>
        </div>,
        {
          duration: 4000,
          icon: '🎉',
        }
      );
    }, 2000);
  };

  if (showCheckoutSuccess) {
    const newRecommendations = generateRecommendations(user).slice(0, 3);
    
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="h-10 w-10 text-white" />
            </div>
            
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Order Confirmed!
            </h1>
            
            <p className="text-lg text-gray-600 mb-8">
              Thank you for your purchase. Your order has been processed successfully.
            </p>

            <div className="bg-red-50 rounded-xl p-6 mb-8">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <Award className="h-6 w-6 text-red-600" />
                <span className="text-xl font-bold text-red-900">
                  {totalRewardPoints} Reward Points Earned!
                </span>
              </div>
              <p className="text-red-700">
                Your new total: {user.reward_points + totalRewardPoints} points
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <button
                onClick={() => navigate('/products')}
                className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors duration-200 font-semibold"
              >
                Continue Shopping
              </button>
              <button
                onClick={() => navigate('/history')}
                className="bg-gray-200 text-gray-900 px-6 py-3 rounded-lg hover:bg-gray-300 transition-colors duration-200 font-semibold"
              >
                View Order History
              </button>
            </div>

            {/* New Recommendations */}
            {newRecommendations.length > 0 && (
              <div className="text-left">
                <div className="flex items-center space-x-2 mb-6">
                  <Sparkles className="h-6 w-6 text-red-600" />
                  <h3 className="text-xl font-bold text-gray-900">
                    New Recommendations Just for You
                  </h3>
                </div>
                
                <div className="grid md:grid-cols-3 gap-6">
                  {newRecommendations.map((productName) => {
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
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingCart className="h-12 w-12 text-gray-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Your cart is empty</h2>
            <p className="text-gray-600 mb-8">
              Looks like you haven't added any products to your cart yet.
            </p>
            <button
              onClick={() => navigate('/products')}
              className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors duration-200 font-semibold"
            >
              Browse Products
            </button>
          </div>

          {/* Recommendations for empty cart */}
          {recommendations.length > 0 && (
            <div className="mt-16">
              <h3 className="text-2xl font-bold text-gray-900 mb-8 text-center">
                Recommended for You
              </h3>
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
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/products')}
              className="text-red-600 hover:text-red-700 flex items-center space-x-1"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>Continue Shopping</span>
            </button>
            <div className="flex items-center space-x-2">
              <ShoppingCart className="h-6 w-6 text-gray-900" />
              <h1 className="text-2xl font-bold text-gray-900">Shopping Cart</h1>
              <span className="bg-red-600 text-white text-sm px-2 py-1 rounded-full">
                {items.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-md">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Cart Items</h2>
              </div>
              
              <div className="divide-y divide-gray-200">
                {items.map((item) => (
                  <div key={item.name} className="p-6">
                    <div className="flex items-start space-x-4">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                      />
                      
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          {item.name}
                        </h3>
                        
                        <div className="flex items-center space-x-4 mb-2">
                          <div className="flex items-center space-x-2">
                            <span className="text-xl font-bold text-red-600">
                              ₹{item.price.toLocaleString()}
                            </span>
                            {item.discount > 0 && (
                              <span className="text-sm text-gray-500 line-through">
                                ₹{item.originalPrice.toLocaleString()}
                              </span>
                            )}
                          </div>
                          
                          {item.discount > 0 && (
                            <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full font-semibold">
                              {item.discount}% OFF
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <span className="text-sm text-gray-600">Quantity:</span>
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => handleQuantityChange(item.name, item.quantity - 1)}
                                className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center transition-colors duration-200"
                              >
                                <Minus className="h-4 w-4" />
                              </button>
                              <span className="w-8 text-center font-medium">{item.quantity}</span>
                              <button
                                onClick={() => handleQuantityChange(item.name, item.quantity + 1)}
                                className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center transition-colors duration-200"
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center space-x-4">
                            <div className="text-right">
                              <div className="text-sm text-gray-600">Points</div>
                              <div className="text-sm font-semibold text-red-600">
                                +{item.rewardPoints * item.quantity}
                              </div>
                            </div>
                            
                            <button
                              onClick={() => removeFromCart(item.name)}
                              className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded-full transition-colors duration-200"
                              title="Remove from cart"
                            >
                              <Trash2 className="h-5 w-5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div>
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-6">Order Summary</h2>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{(totalAmount + totalDiscount).toLocaleString()}</span>
                </div>
                
                {totalDiscount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>-₹{totalDiscount.toLocaleString()}</span>
                  </div>
                )}
                
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span className="text-green-600">Free</span>
                </div>
                
                <div className="border-t pt-4 flex justify-between text-xl font-bold text-gray-900">
                  <span>Total</span>
                  <span>₹{totalAmount.toLocaleString()}</span>
                </div>
              </div>

              {/* Reward Points */}
              <div className="bg-red-50 rounded-lg p-4 mb-6">
                <div className="flex items-center space-x-2 mb-2">
                  <Award className="h-5 w-5 text-red-600" />
                  <span className="font-semibold text-red-900">Reward Points</span>
                </div>
                <div className="text-sm text-red-700">
                  You'll earn <span className="font-semibold">{totalRewardPoints} points</span> from this purchase
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={isCheckingOut}
                className="w-full bg-red-600 text-white py-4 rounded-lg hover:bg-red-700 transition-colors duration-200 font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {isCheckingOut ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="h-5 w-5" />
                    <span>Checkout</span>
                  </>
                )}
              </button>

              <p className="text-xs text-gray-500 text-center mt-3">
                Secure checkout with 256-bit SSL encryption
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;