import { createContext, useContext } from 'react';

export const CheckoutTestAuth = createContext({
  isAuthenticated: false, isLoading: false, user: null as { credits: number } | null,
});
export const useAuth = () => useContext(CheckoutTestAuth);
