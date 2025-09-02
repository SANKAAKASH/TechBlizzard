import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { generateRecommendations } from '../utils/recommendations';
import { calculateDiscount, applyDiscount } from '../utils/discounts';
import { calculateRewardPoints } from '../utils/rewards';
import ProductCard from '../components/ProductCard';
import productsData from '../data/products.json';
import {
  ArrowLeft,
  ShoppingCart,
  Star,
  Award,
  Shield,
  Truck,
  Zap,
  CheckCircle,
  Info
} from 'lucide-react';
import toast from 'react-hot-toast';

const ProductDetail: React.FC = () => {
  const { productName } = useParams<{ productName: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();

  if (!productName || !productsData[productName]) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Product Not Found</h2>
          <p className="text-gray-600 mb-4">The product you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate('/products')}
            className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors duration-200"
          >
            Back to Products
          </button>
        </div>
      </div>
    );
  }

  const product = productsData[productName];
  const discountInfo = calculateDiscount(user, productName);
  const { discountedPrice, discountAmount } = applyDiscount(product.price, discountInfo.discountPercent);
  const rewardPoints = calculateRewardPoints(user);
  const recommendations = generateRecommendations(user, productName);
  const isPurchased = user?.purchased_products.includes(productName);

  const handleAddToCart = () => {
    const cartItem = {
      name: productName,
      price: discountedPrice,
      originalPrice: product.price,
      discount: discountInfo.discountPercent,
      rewardPoints,
      image: product.image,
      quantity: 1,
    };

    addToCart(cartItem);
    
    toast.success(
      <div>
        <div className="font-semibold">{productName} added to cart!</div>
        <div className="text-sm text-gray-600">
          {discountInfo.discountPercent > 0 && `${discountInfo.discountPercent}% discount applied • `}
          +{rewardPoints} reward points
        </div>
      </div>,
      {
        duration: 3000,
        icon: '🛒',
      }
    );
  };

  const features = [
    { icon: Shield, text: 'Warranty Included' },
    { icon: Truck, text: 'Free Shipping' },
    { icon: Award, text: 'Professional Installation' },
    { icon: CheckCircle, text: 'Quality Assured' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-2 text-sm">
            <button
              onClick={() => navigate('/products')}
              className="text-red-600 hover:text-red-700 flex items-center space-x-1"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Products</span>
            </button>
            <span className="text-gray-400">/</span>
            <span className="text-gray-600">{productName}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Product Details */}
        <div className="grid lg:grid-cols-2 gap-12 mb-12">
          {/* Product Image */}
          <div className="relative">
            <div className="aspect-square bg-white rounded-2xl shadow-lg overflow-hidden">
              <img
                src={product.image}
                alt={productName}
                className="w-full h-full object-cover"
              />
              
              {/* Status Badges */}
              <div className="absolute top-4 left-4 flex flex-col space-y-2">
                {discountInfo.discountPercent > 0 && (
                  <div className="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center space-x-1">
                    <Zap className="h-3 w-3" />
                    <span>{discountInfo.discountPercent}% OFF</span>
                  </div>
                )}
                {isPurchased && (
                  <div className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center space-x-1">
                    <Star className="h-3 w-3 fill-current" />
                    <span>Owned</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Product Info */}
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">{productName}</h1>
            
            <p className="text-lg text-gray-600 mb-6 leading-relaxed">
              {product.description}
            </p>

            {/* Pricing */}
            <div className="bg-white rounded-xl p-6 shadow-md mb-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="flex items-center space-x-3">
                    <span className="text-4xl font-bold text-red-600">
                      ₹{discountedPrice.toLocaleString()}
                    </span>
                    {discountInfo.discountPercent > 0 && (
                      <span className="text-2xl text-gray-500 line-through">
                        ₹{product.price.toLocaleString()}
                      </span>
                    )}
                  </div>
                  {discountInfo.discountPercent > 0 && (
                    <div className="text-green-600 font-semibold mt-1">
                      You save ₹{discountAmount.toLocaleString()}
                    </div>
                  )}
                </div>
                
                <div className="text-right">
                  <div className="text-sm text-gray-600">Earn</div>
                  <div className="text-lg font-bold text-red-600 flex items-center space-x-1">
                    <Award className="h-5 w-5" />
                    <span>+{rewardPoints} points</span>
                  </div>
                </div>
              </div>

              {/* Discount Breakdown */}
              {discountInfo.discountPercent > 0 && (
                <div className="bg-red-50 rounded-lg p-4 mb-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Info className="h-5 w-5 text-red-600" />
                    <span className="font-semibold text-red-900">Your Discount Breakdown</span>
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Base discount:</span>
                      <span className="text-gray-900">{discountInfo.baseDiscount}%</span>
                    </div>
                    {discountInfo.loyaltyBonus > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Loyalty bonus:</span>
                        <span className="text-gray-900">+{discountInfo.loyaltyBonus}%</span>
                      </div>
                    )}
                    {discountInfo.isInUserSuggestions && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Suggested item bonus:</span>
                        <span className="text-gray-900">+3%</span>
                      </div>
                    )}
                    <div className="border-t pt-1 flex justify-between font-semibold">
                      <span className="text-gray-900">Total discount:</span>
                      <span className="text-red-600">{discountInfo.discountPercent}%</span>
                    </div>
                  </div>
                </div>
              )}

              <button
                onClick={handleAddToCart}
                className="w-full bg-red-600 text-white py-4 rounded-lg hover:bg-red-700 transition-colors duration-200 font-semibold flex items-center justify-center space-x-2 text-lg"
              >
                <ShoppingCart className="h-6 w-6" />
                <span>Add to Cart</span>
              </button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-2 gap-4">
              {features.map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center space-x-3 bg-white rounded-lg p-4 shadow-md">
                  <Icon className="h-5 w-5 text-red-600 flex-shrink-0" />
                  <span className="text-gray-900 font-medium">{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <div>
            <div className="flex items-center space-x-3 mb-8">
              <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
                <Star className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Recommended for You</h2>
                <p className="text-gray-600">
                  Products that complement your selection
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {recommendations.slice(0, 4).map((productName) => {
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
};

export default ProductDetail;