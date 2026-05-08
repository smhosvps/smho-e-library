import { useEffect, useState } from 'react';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import Loader from '@/components/loader/Loader';
import { useDispatch } from 'react-redux';
import { setSelectedCurrency } from '@/redux/currencySlice/currencySlice';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { useGetCurrenciesQuery } from '@/redux/features/currencyApi/currencyApi';
import { Check, ChevronDown, Globe } from 'lucide-react';


interface Country {
  _id: string;
  name: string;
  currency: string; // Changed to string to be more flexible
  exchangeRate: number;
}

// Country flag mapping
const countryFlags: Record<string, string> = {
  'Nigeria': '🇳🇬',
  'United States': '🇺🇸',
  'South Africa': '🇿🇦',
  'Ghana': '🇬🇭',
  // Add more countries as needed
};

const currencyNames: Record<string, string> = {
  USD: 'US Dollar',
  NGN: 'Nigerian Naira',
  ZAR: 'South African Rand',
  GHS: 'Ghanaian Cedi'
};

export default function ChooseCurrency({ onAccept }: { onAccept: () => void }) {
  const dispatch = useDispatch();
  const { data, isLoading } = useGetCurrenciesQuery({});
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (data && data.length > 0) {
      const savedCountry = localStorage.getItem('selectedCountry');
      const initialCountry = savedCountry 
        ? JSON.parse(savedCountry) 
        : data[0];
      setSelectedCountry(initialCountry);
      
      // Show the modal after a brief delay for better UX
      setTimeout(() => setIsVisible(true), 100);
    }
  }, [data]);

  useEffect(() => {
    if (selectedCountry) {
      localStorage.setItem('selectedCountry', JSON.stringify(selectedCountry));
      dispatch(setSelectedCurrency(selectedCountry));
    }
  }, [selectedCountry, dispatch]);

  const handleCountryChange = (value: string) => {
    const newCountry = data.find((c: Country) => c.name === value);
    if (newCountry) {
      setSelectedCountry(newCountry);
    }
  };

  const handleAcceptAndReload = () => {
    setIsVisible(false);
    onAccept();
    // Small delay to ensure smooth animation before reload
    setTimeout(() => {
      window.location.reload();
    }, 300);
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-gradient-to-b from-gray-800/90 to-gray-900/90 backdrop-blur-xl rounded-2xl p-8 border border-gray-700/50 shadow-2xl">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center animate-pulse">
              <Globe className="w-8 h-8 text-white" />
            </div>
            <Loader />
            <p className="text-gray-300">Loading currencies...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AnimatePresence>
      {/* Overlay */}
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          onClick={() => setIsVisible(false)}
        />
      )}
      
      {/* Currency selection panel */}
      <motion.div
        initial={{ y: "100%", opacity: 0 }}
        animate={{ y: isVisible ? 0 : "100%", opacity: isVisible ? 1 : 0 }}
        exit={{ y: "100%", opacity: 0 }}
        transition={{ 
          type: "spring", 
          damping: 20, 
          stiffness: 100,
          duration: 0.3 
        }}
        className="fixed bottom-0 left-0 right-0 z-50"
      >
        <div className="bg-gradient-to-b from-gray-800/95 to-gray-900/95 backdrop-blur-xl border-t border-gray-700/50 shadow-2xl shadow-black/50">
          {/* Draggable handle */}
          <div className="flex justify-center pt-3 pb-2">
            <div className="w-16 h-1.5 bg-gray-600/50 rounded-full cursor-ns-resize" />
          </div>
          
          <div className="p-4 md:p-6 max-w-7xl mx-auto">
            <div className="flex flex-col items-start md:items-center gap-4 md:gap-6">
              {/* Icon and header */}
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-gradient-to-r from-yellow-500 to-yellow-600 border border-gray-500">
                  <Globe className="w-5 h-5 text-gray-800" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Choose Your Currency
                  </h3>
                  <p className="text-sm text-yellow-400">
                    Select your preferred country and currency
                  </p>
                </div>
              </div>
              
              {/* Currency selector */}
              <div className="flex-1 min-w-0">
                <div className="mb-2">
                  <label className="text-sm font-medium text-gray-300">
                    Country & Currency
                  </label>
                </div>
                <Select
                  value={selectedCountry?.name}
                  onValueChange={handleCountryChange}
                >
                  <SelectTrigger className="w-full h-12 bg-gray-800/60 border-gray-700 hover:border-blue-500/50 focus:ring-blue-500/20 focus:ring-2 text-white rounded-xl">
                    <SelectValue placeholder="Select a country">
                      {selectedCountry && (
                        <div className="flex items-center justify-between w-full">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">
                              {countryFlags[selectedCountry.name] || '🇺🇸'}
                            </span>
                            <div className="flex flex-col items-start">
                              <span className="font-medium text-white">
                                {selectedCountry.name}
                              </span>
                              <span className="text-xs text-gray-400">
                                {selectedCountry.currency} - {currencyNames[selectedCountry.currency] || selectedCountry.currency}
                              </span>
                            </div>
                          </div>
                          <ChevronDown className="w-4 h-4 text-gray-400 ml-auto" />
                        </div>
                      )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700 text-white max-h-[300px] overflow-y-auto">
                    {data?.map((country: Country) => (
                      <SelectItem 
                        key={country._id} 
                        value={country.name}
                        className="hover:bg-gray-700/50 focus:bg-gray-700/50 focus:text-white"
                      >
                        <div className="flex items-center gap-3 py-2">
                          <span className="text-2xl">
                            {countryFlags[country.name] || '🇺🇸'}
                          </span>
                          <div className="flex flex-col items-start">
                            <span className="font-medium">
                              {country.name}
                            </span>
                            <span className="text-xs text-gray-400">
                              {country.currency} - {currencyNames[country.currency] || country.currency}
                            </span>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                {/* Exchange rate info */}
                {selectedCountry && (
                  <div className="mt-3 p-3 bg-gray-800/40 rounded-lg border border-gray-700/30">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">Exchange Rate</span>
                      <span className="text-sm font-medium text-white">
                        1 USD ≈ {selectedCountry?.exchangeRate?.toFixed(2)} {selectedCountry.currency}
                      </span>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Accept button */}
              <Button 
                onClick={handleAcceptAndReload}
                className="w-full md:w-auto bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold h-12 px-6 rounded-xl shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 transition-all duration-300"
              >
                <Check className="w-4 h-4 mr-2" />
                Accept & Continue
              </Button>
            </div>
            
            {/* Footer note */}
            <div className="mt-4 pt-4 border-t border-gray-700/30">
              <p className="text-xs text-gray-500 text-center">
                You can change this anytime in your profile settings
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}