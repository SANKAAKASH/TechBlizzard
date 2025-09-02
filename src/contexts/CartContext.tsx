import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';

export interface CartItem {
  name: string;
  price: number;
  originalPrice: number;
  discount: number;
  rewardPoints: number;
  image: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  totalAmount: number;
  totalDiscount: number;
  totalRewardPoints: number;
}

type CartAction =
  | { type: 'ADD_TO_CART'; payload: CartItem }
  | { type: 'REMOVE_FROM_CART'; payload: string }
  | { type: 'UPDATE_QUANTITY'; payload: { name: string; quantity: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'LOAD_CART'; payload: CartState };

interface CartContextType extends CartState {
  addToCart: (item: CartItem) => void;
  removeFromCart: (name: string) => void;
  updateQuantity: (name: string, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case 'ADD_TO_CART': {
      const existingItemIndex = state.items.findIndex(
        (item) => item.name === action.payload.name
      );

      let newItems;
      if (existingItemIndex > -1) {
        newItems = state.items.map((item, index) =>
          index === existingItemIndex
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        newItems = [...state.items, { ...action.payload, quantity: 1 }];
      }

      const totalAmount = newItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );
      const totalDiscount = newItems.reduce(
        (sum, item) => sum + (item.originalPrice - item.price) * item.quantity,
        0
      );
      const totalRewardPoints = newItems.reduce(
        (sum, item) => sum + item.rewardPoints * item.quantity,
        0
      );

      return {
        items: newItems,
        totalAmount,
        totalDiscount,
        totalRewardPoints,
      };
    }

    case 'REMOVE_FROM_CART': {
      const newItems = state.items.filter((item) => item.name !== action.payload);
      const totalAmount = newItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );
      const totalDiscount = newItems.reduce(
        (sum, item) => sum + (item.originalPrice - item.price) * item.quantity,
        0
      );
      const totalRewardPoints = newItems.reduce(
        (sum, item) => sum + item.rewardPoints * item.quantity,
        0
      );

      return {
        items: newItems,
        totalAmount,
        totalDiscount,
        totalRewardPoints,
      };
    }

    case 'UPDATE_QUANTITY': {
      if (action.payload.quantity <= 0) {
        return cartReducer(state, { type: 'REMOVE_FROM_CART', payload: action.payload.name });
      }

      const newItems = state.items.map((item) =>
        item.name === action.payload.name
          ? { ...item, quantity: action.payload.quantity }
          : item
      );

      const totalAmount = newItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );
      const totalDiscount = newItems.reduce(
        (sum, item) => sum + (item.originalPrice - item.price) * item.quantity,
        0
      );
      const totalRewardPoints = newItems.reduce(
        (sum, item) => sum + item.rewardPoints * item.quantity,
        0
      );

      return {
        items: newItems,
        totalAmount,
        totalDiscount,
        totalRewardPoints,
      };
    }

    case 'CLEAR_CART':
      return {
        items: [],
        totalAmount: 0,
        totalDiscount: 0,
        totalRewardPoints: 0,
      };

    case 'LOAD_CART':
      return action.payload;

    default:
      return state;
  }
};

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, {
    items: [],
    totalAmount: 0,
    totalDiscount: 0,
    totalRewardPoints: 0,
  });

  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      dispatch({ type: 'LOAD_CART', payload: JSON.parse(savedCart) });
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(state));
  }, [state]);

  const addToCart = (item: CartItem) => {
    dispatch({ type: 'ADD_TO_CART', payload: item });
  };

  const removeFromCart = (name: string) => {
    dispatch({ type: 'REMOVE_FROM_CART', payload: name });
  };

  const updateQuantity = (name: string, quantity: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { name, quantity } });
  };

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
  };

  return (
    <CartContext.Provider
      value={{
        ...state,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};