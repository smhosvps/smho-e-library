/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCart } from '@/cart/CartContext';
import { useGetCurrenciesQuery } from '@/redux/features/currencyApi/currencyApi';
import { X, ShoppingBag, Trash2, RefreshCw, Globe } from 'lucide-react';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface CurrencyData {
  _id: string;
  name: string;
  currency: string;
  value: number; // Exchange rate: local currency per 1 USD
  __v: number;
}

interface CartItem {
  id: string;
  title: string;
  author: string;
  price: number;
  originalCurrency?: string; // Optional - might be missing
  image: string;
  free?: boolean;
}

export default function CartSidebar({ 
  isOpen, 
  onClose 
}: { 
  isOpen: boolean; 
  onClose: () => void 
}) {
  const navigate = useNavigate();
  const { 
    cart, 
    removeFromCart, 
    clearCart 
  } = useCart();

  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyData | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { data: locationsData, refetch: refetchCurrencies } = useGetCurrenciesQuery({});

  // Load selected currency from localStorage
  useEffect(() => {
    if (locationsData?.length > 0) {
      const savedCurrency = localStorage.getItem('selectedCountry');
      if (savedCurrency) {
        try {
          const parsedCurrency = JSON.parse(savedCurrency);
          if (parsedCurrency && parsedCurrency.currency) {
            const matchedCurrency = locationsData.find(
              (loc: CurrencyData) => loc.currency === parsedCurrency.currency
            ) || parsedCurrency;
            setSelectedCurrency(matchedCurrency);
          } else {
            setSelectedCurrency(locationsData[0]);
          }
        } catch (e) {
          console.error('Error parsing saved currency:', e);
          setSelectedCurrency(locationsData[0]);
        }
      } else {
        setSelectedCurrency(locationsData[0]);
      }
    }
  }, [locationsData]);

  // Handle currency change
  const handleCurrencyChange = (currencyCode: string) => {
    const newCurrency = locationsData?.find((c: CurrencyData) => c.currency === currencyCode);
    if (newCurrency) {
      setSelectedCurrency(newCurrency);
      localStorage.setItem('selectedCountry', JSON.stringify(newCurrency));
    }
  };

  // Handle refresh
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refetchCurrencies();
    } catch (error) {
      console.error('Error refreshing currencies:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Get default currency for items missing originalCurrency
  const getItemCurrency = useCallback((item: CartItem): string => {
    if (item.originalCurrency) return item.originalCurrency;
    if (item.price === 0 || item.free) return 'USD';
    if (item.price % 1 !== 0 && item.price < 100) return 'USD';
    return 'USD';
  }, []);

  // Calculate conversion rate between currencies
  const calculateConversionRate = useCallback((fromCurrency: string, toCurrency: string): number => {
    if (fromCurrency === toCurrency) return 1;
    const fromData = locationsData?.find((c: CurrencyData) => c.currency === fromCurrency);
    const toData = locationsData?.find((c: CurrencyData) => c.currency === toCurrency);
    if (!fromData || !toData) return 1;
    const usdValue = 1 / fromData.value;
    return usdValue * toData.value;
  }, [locationsData]);

  // Calculate price in selected currency
  const getConvertedPrice = useCallback((item: CartItem): number => {
    if (!selectedCurrency || item.price === 0 || item.free) return item.price;
    const itemCurrency = getItemCurrency(item);
    if (itemCurrency === selectedCurrency.currency) return item.price;
    const conversionRate = calculateConversionRate(itemCurrency, selectedCurrency.currency);
    return Math.round((item.price * conversionRate) * 100) / 100;
  }, [selectedCurrency, calculateConversionRate, getItemCurrency]);

  // Format currency display
  const formatCurrencyDisplay = useCallback((price: number, currency: string): string => {
    if (price === 0) return 'FREE';
    try {
      const formatter = new Intl.NumberFormat(
        currency === "NGN" ? "en-NG" : "en-US", 
        {
          style: "currency",
          currency: currency,
          minimumFractionDigits: currency === "NGN" ? 0 : 2,
          maximumFractionDigits: currency === "NGN" ? 0 : 2,
        }
      );
      return formatter.format(price);
    } catch (error) {
      if (currency === "NGN") return `₦${Math.round(price).toLocaleString()}`;
      if (currency === "USD") return `$${price.toFixed(2)}`;
      return `${currency} ${price.toFixed(2)}`;
    }
  }, []);

  // Get display price for item
  const getDisplayPrice = useCallback((item: CartItem): string => {
    if (item.free || item.price === 0) return "FREE";
    const convertedPrice = getConvertedPrice(item);
    return formatCurrencyDisplay(convertedPrice, selectedCurrency?.currency || getItemCurrency(item));
  }, [getConvertedPrice, formatCurrencyDisplay, selectedCurrency, getItemCurrency]);

  // Get original price display
  const getOriginalPriceDisplay = useCallback((item: CartItem): string => {
    if (item.price === 0 || item.free) return "FREE";
    const itemCurrency = getItemCurrency(item);
    return formatCurrencyDisplay(item.price, itemCurrency);
  }, [formatCurrencyDisplay, getItemCurrency]);

  // Calculate cart total in selected currency
  const getCartTotalInSelectedCurrency = useCallback((): number => {
    if (!selectedCurrency || cart.length === 0) return 0;
    return cart.reduce((total, item) => total + getConvertedPrice(item), 0);
  }, [cart, selectedCurrency, getConvertedPrice]);

  // Get original cart total (USD equivalent for reference)
  const getCartTotalOriginal = useCallback((): number => {
    if (cart.length === 0) return 0;
    return cart.reduce((total, item: any) => {
      if (item.price === 0 || item.free) return total;
      const itemCurrency = getItemCurrency(item);
      let priceInUSD = item.price;
      if (itemCurrency !== 'USD') {
        const usdRate = locationsData?.find((c: CurrencyData) => c.currency === itemCurrency);
        if (usdRate) priceInUSD = item.price / usdRate.value;
      }
      return total + priceInUSD;
    }, 0);
  }, [cart, locationsData, getItemCurrency]);

  const handleCheckout = () => {
    onClose();
    navigate('/checkout');
  };

  const hasCurrencyConversion = useMemo(() => {
    if (!selectedCurrency || cart.length === 0) return false;
    return cart.some(item => {
      const itemCurrency = getItemCurrency(item);
      return itemCurrency !== selectedCurrency.currency && item.price > 0;
    });
  }, [cart, selectedCurrency, getItemCurrency]);

  const originalTotalDisplay = useMemo(() => {
    const total = getCartTotalOriginal();
    if (total === 0) return "FREE";
    return `$${total.toFixed(2)} (USD equivalent)`;
  }, [getCartTotalOriginal]);

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 right-0 w-full md:w-96 bg-[#1b2e39] border-l border-gray-700 shadow-2xl transition-transform duration-300 z-50 ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}>
        <div className="h-full flex flex-col">
          {/* Cart Header */}
          <div className="p-6 border-b border-gray-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-6 h-6 text-yellow-400" />
                <h3 className="text-2xl font-bold text-white">Your Cart</h3>
                {cart.length > 0 && (
                  <span className="px-2 py-1 bg-yellow-500 text-gray-900 text-xs font-bold rounded-full">
                    {cart.length} {cart.length === 1 ? 'item' : 'items'}
                  </span>
                )}
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>
          </div>

          {/* Currency Selector */}
          <div className="p-4 border-b border-gray-700 bg-[#13242e]">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-yellow-400" />
                <span className="text-sm text-gray-300">Display in:</span>
              </div>
              <div className="flex-1 max-w-[180px]">
                <Select
                  value={selectedCurrency?.currency}
                  onValueChange={handleCurrencyChange}
                >
                  <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white text-sm h-8 rounded-full">
                    <SelectValue>
                      {selectedCurrency ? (
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{selectedCurrency.currency}</span>
                        </div>
                      ) : 'Select'}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent className="bg-[#13242e] border-gray-700 text-white rounded-xl">
                    {locationsData?.map((currency: CurrencyData) => (
                      <SelectItem key={currency._id} value={currency.currency} className="text-sm">
                        <div className="flex items-center justify-between w-full">
                          <span>{currency.currency} - {currency.name}</span>
                          <span className="text-xs text-yellow-400">
                            1 USD = {currency.value.toFixed(2)}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <button
                onClick={handleRefresh}
                className="p-1.5 hover:bg-white/10 rounded-full transition-colors"
                title="Refresh currencies"
                disabled={isRefreshing}
              >
                <RefreshCw className={`w-4 h-4 text-gray-400 ${isRefreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>
            {selectedCurrency && (
              <div className="mt-2 text-xs text-gray-400 text-center">
                1 USD = {selectedCurrency.value.toLocaleString()} {selectedCurrency.currency}
              </div>
            )}
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto p-6">
            {cart.length === 0 ? (
              <div className="text-center py-12">
                <ShoppingBag className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">Your cart is empty</p>
                <p className="text-gray-500 text-sm mt-2">Add some ebooks to get started!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.map((item) => {
                  const displayPrice = getDisplayPrice(item);
                  const originalPrice = getOriginalPriceDisplay(item);
                  const itemCurrency = getItemCurrency(item);
                  const needsConversion = selectedCurrency && 
                    itemCurrency !== selectedCurrency.currency && 
                    item.price > 0;
                  
                  return (
                    <div 
                      key={item.id} 
                      className="flex gap-4 p-4 bg-gray-800/30 rounded-xl border border-gray-700 hover:bg-gray-800/50 transition-colors"
                    >
                      <img 
                        src={item.image} 
                        alt={item.title}
                        className="flex-shrink-0 w-16 h-16 rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <h4 className="font-semibold text-white text-sm line-clamp-2">
                          {item.title}
                        </h4>
                        <p className="text-gray-400 text-xs mt-1">{item.author}</p>
                        
                        <div className="flex items-center justify-between mt-4">
                          <div className="text-left">
                            <div className="font-bold text-yellow-400 text-lg">
                              {displayPrice}
                            </div>
                            {needsConversion && (
                              <div className="text-xs text-gray-500 mt-1">
                                {originalPrice} originally
                                <span className="ml-1 text-gray-400">({itemCurrency})</span>
                              </div>
                            )}
                          </div>
                          
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-red-400 hover:text-red-300 hover:bg-red-500/10 p-2 rounded-full transition-colors flex items-center gap-1"
                            title="Remove from cart"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span className="text-xs">Remove</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Cart Footer */}
          <div className="p-6 border-t border-gray-700 space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-white">Subtotal:</span>
                <span className="text-xl font-bold text-white">
                  {formatCurrencyDisplay(
                    getCartTotalInSelectedCurrency(), 
                    selectedCurrency?.currency || 'USD'
                  )}
                </span>
              </div>
              
              {hasCurrencyConversion && (
                <div className="flex justify-between items-center text-sm text-gray-400">
                  <span>Original total:</span>
                  <span>{originalTotalDisplay}</span>
                </div>
              )}
              
              <div className="text-xs text-gray-500 pt-2 border-t border-gray-700/30">
                {hasCurrencyConversion ? (
                  <div>
                    Prices converted to {selectedCurrency?.currency || 'USD'}
                    <br />
                    Exchange rates: 1 USD = {selectedCurrency?.value.toLocaleString()} {selectedCurrency?.currency}
                  </div>
                ) : (
                  <div>All prices in {selectedCurrency?.currency || 'USD'}</div>
                )}
              </div>
            </div>
            
            <div className="space-y-3">
              {cart.length > 0 && (
                <button
                  onClick={clearCart}
                  className="w-full px-4 py-3 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-full transition-colors flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear All Items
                </button>
              )}
              <button
                onClick={handleCheckout}
                disabled={cart.length === 0}
                className={`w-full py-3 rounded-full font-semibold transition-all duration-300 ${
                  cart.length === 0
                    ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                    : 'bg-yellow-500 hover:bg-yellow-600 text-gray-900 transform hover:scale-[1.02] shadow-lg'
                }`}
              >
                Proceed to Checkout
              </button>
            </div>
            
            <div className="space-y-2 pt-4 border-t border-gray-700/30">
              <p className="text-gray-400 text-xs text-center">
                📚 Each ebook can only be purchased once
              </p>
              <p className="text-gray-400 text-xs text-center">
                Free lifetime updates included with all purchases
              </p>
              <p className="text-gray-400 text-xs text-center">
                Exchange rates updated daily
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}