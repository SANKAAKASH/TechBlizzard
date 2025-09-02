export const calculateRewardPoints = (user, itemCount = 1) => {
  if (!user) return 0;

  const basePoints = 10;
  const purchaseFrequency = user.purchase_frequency_per_year;
  
  // points = base * (1 + purchase_frequency_per_year / 10)
  const multiplier = 1 + (purchaseFrequency / 10);
  const pointsPerItem = Math.floor(basePoints * multiplier);
  
  return pointsPerItem * itemCount;
};

export const updateUserRewardPoints = (user, pointsEarned) => {
  return {
    ...user,
    reward_points: user.reward_points + pointsEarned
  };
};

export const getLoyaltyTier = (purchaseFrequency) => {
  if (purchaseFrequency >= 10) return 'Platinum';
  if (purchaseFrequency >= 7) return 'Gold';
  if (purchaseFrequency >= 4) return 'Silver';
  return 'Bronze';
};