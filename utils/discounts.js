export const calculateDiscount = (user, productName) => {
  if (!user) return { discountPercent: 0, loyaltyBonus: 0 };

  const purchaseFrequency = user.purchase_frequency_per_year;
  
  // Base discount calculation
  let baseDiscount = Math.floor(purchaseFrequency / 2) * 2;
  
  // Loyalty tier bonus
  let loyaltyBonus = 0;
  if (purchaseFrequency >= 10) {
    loyaltyBonus = 5;
  } else if (purchaseFrequency >= 7) {
    loyaltyBonus = 4;
  } else if (purchaseFrequency >= 4) {
    loyaltyBonus = 2;
  }

  let totalDiscount = baseDiscount + loyaltyBonus;

  // Extra 3% if product is in user suggestions
  const isInUserSuggestions = user.suggested_products.includes(productName);
  if (isInUserSuggestions) {
    totalDiscount += 3;
  }

  // Cap at 25% as specified
  totalDiscount = Math.min(25, totalDiscount);
  
  // Minimum discount cap at 20% as mentioned in requirements
  totalDiscount = Math.min(20, totalDiscount);

  return {
    discountPercent: totalDiscount,
    loyaltyBonus,
    isInUserSuggestions,
    baseDiscount
  };
};

export const applyDiscount = (originalPrice, discountPercent) => {
  const discountAmount = (originalPrice * discountPercent) / 100;
  return {
    discountedPrice: originalPrice - discountAmount,
    discountAmount,
    savings: discountAmount
  };
};