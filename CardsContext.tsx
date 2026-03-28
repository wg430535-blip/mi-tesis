// Contexto para gestión de tarjetas de prueba
import { createContext, useContext, type ReactNode } from 'react';
import { useCards } from '@/hooks/useCards';
import type { CreditCard, CardBrand } from '@/types';

interface CardsContextType {
  cards: CreditCard[];
  isGenerating: boolean;
  selectedCards: Set<string>;
  generateCards: (count?: number, brand?: CardBrand, first12Digits?: string, expiryMonth?: string, expiryYear?: string, manualCVV?: string) => CreditCard[];
  generateTestSet: () => CreditCard[];
  removeCard: (id: string) => void;
  clearCards: () => void;
  updateCard: (id: string, updates: Partial<CreditCard>) => void;
  validateCard: (cardNumber: string) => boolean;
  getCardBrand: (cardNumber: string) => CardBrand;
  getValidCards: () => CreditCard[];
  exportCards: () => string;
  exportFullCards: () => string;
  toggleCardSelection: (cardId: string) => void;
  selectAllCards: () => void;
  deselectAllCards: () => void;
  selectByBrand: (brand: CardBrand) => void;
  getSelectedCards: () => CreditCard[];
  getCardsByBrand: (brand: CardBrand) => CreditCard[];
  importCards: (jsonData: string) => boolean;
}

const CardsContext = createContext<CardsContextType | undefined>(undefined);

export function CardsProvider({ children }: { children: ReactNode }) {
  const cardsHook = useCards();

  return (
    <CardsContext.Provider value={cardsHook}>
      {children}
    </CardsContext.Provider>
  );
}

export function useCardsContext() {
  const context = useContext(CardsContext);
  if (context === undefined) {
    throw new Error('useCardsContext must be used within a CardsProvider');
  }
  return context;
}
