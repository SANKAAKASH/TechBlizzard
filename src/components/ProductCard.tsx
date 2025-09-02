import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Eye, Star, Zap } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { calculateDiscount, applyDiscount } from '../utils/discounts';
import { calculateRewardPoints } from '../utils/rewards';
import toast from 'react-hot-toast';

interface ProductCardProps {
  name: string;
  price: number;
  description: string;
  image: string;
}

const ProductCard: React.FC<ProductCardProps> = ({ name, price, description, image }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();

  const discountInfo = calculateDiscount(user, name);
  const { discountedPrice, discountAmount } = applyDiscount(price, discountInfo.discountPercent);
  const rewardPoints = calculateRewardPoints(user);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    const cartItem = {
      name,
      price: discountedPrice,
      originalPrice: price,
      discount: discountInfo.discountPercent,
      rewardPoints,
      image,
      quantity: 1,
    };

    addToCart(cartItem);
    
    toast.success(
      <div>
        <div className="font-semibold">{name} added to cart!</div>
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

  const handleViewDetails = () => {
    navigate(`/product/${encodeURIComponent(name)}`);
  };

  const isDiscounted = discountInfo.discountPercent > 0;
  const isPurchased = user?.purchased_products.includes(name);

  return (
    <div 
      className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 overflow-hidden cursor-pointer group"
      onClick={handleViewDetails}
    >
      <div className="relative">
        <img
          src={image}
          alt={name}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        
        {/* Discount Badge */}
        {isDiscounted && (
          <div className="absolute top-3 left-3 bg-red-600 text-white px-2 py-1 rounded-full text-xs font-semibold flex items-center space-x-1">
            <Zap className="h-3 w-3" />
            <span>{discountInfo.discountPercent}% OFF</span>
          </div>
        )}

        {/* Purchased Badge */}
        {isPurchased && (
          <div className="absolute top-3 right-3 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-semibold flex items-center space-x-1">
            <Star className="h-3 w-3 fill-current" />
            <span>Owned</span>
          </div>
        )}

        {/* Quick Actions Overlay */}
        <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center space-x-4">
          <button
            onClick={handleViewDetails}
            className="bg-white text-gray-900 p-2 rounded-full hover:bg-gray-100 transition-colors duration-200"
            title="View Details"
          >
            <Eye className="h-5 w-5" />
          </button>
          <button
            onClick={handleAddToCart}
            className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors duration-200"
            title="Add to Cart"
          >
            <ShoppingCart className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-1">
          {name}
        </h3>
        
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {description}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <div className="flex items-center space-x-2">
              <span className="text-2xl font-bold text-red-600">
                ₹{discountedPrice.toLocaleString()}
              </span>
              {isDiscounted && (
                <span className="text-lg text-gray-500 line-through">
                  ₹{price.toLocaleString()}
                </span>
              )}
            </div>
            {isDiscounted && (
              <span className="text-sm text-green-600 font-medium">
                You save ₹{discountAmount.toLocaleString()}
              </span>
            )}
          </div>
          
          <div className="text-right">
            <div className="text-sm text-gray-600">Earn</div>
            <div className="text-sm font-semibold text-red-600">
              +{rewardPoints} points
            </div>
          </div>
        </div>

        <div className="mt-4 flex space-x-2">
          <button
            onClick={handleViewDetails}
            className="flex-1 px-4 py-2 border border-red-600 text-red-600 rounded-lg hover:bg-red-50 transition-colors duration-200 text-sm font-medium"
          >
            View Details
          </button>
          <button
            onClick={handleAddToCart}
            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200 text-sm font-medium flex items-center justify-center space-x-2"
          >
            <ShoppingCart className="h-4 w-4" />
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;