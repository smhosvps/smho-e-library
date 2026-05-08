/* eslint-disable @typescript-eslint/no-explicit-any */

import { useState, useEffect, useMemo, useCallback } from "react";
import {
  Search,
  Filter,
  BookOpen,
  Star,
  Eye,
  Globe,
  RefreshCw,
  Award,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import { useGetBookAllQuery } from "./redux/features/ebooksApi/ebookApi";
import { useCart } from "@/cart/CartContext";
import CartButton from "./components/CartButton";
import CartSidebar from "./components/CartSidebar";
import { useGetCurrenciesQuery } from "./redux/features/currencyApi/currencyApi";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface Book {
  id: string;
  title: string;
  author: string;
  authorBio: string;
  category: string;
  price: number;
  originalCurrency: string;
  image: string;
  description: string;
  longDescription: string;
  pages: number;
  rating: number;
  reviews: number;
  downloads: number;
  duration: string;
  format: string[];
  publishedDate: string;
  publisher: string;
  language: string;
  isbn: string;
  featured?: boolean;
  popular?: boolean;
  free?: boolean;
  tags: string[];
  chapters: any[];
}

interface CurrencyData {
  _id: string;
  name: string;
  currency: string;
  value: number; // Exchange rate from USD to this currency
  __v: number;
}

// Custom debounce hook
const useDebounce = <T,>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// Transform API data to match Book interface
const transformApiData = (apiData: any): Book[] => {
  if (!apiData?.success || !apiData.data) return [];

  return apiData.data.map((book: any) => ({
    id: book._id || book.id,
    title: book.name,
    author: book.author,
    authorBio: book.authorBio || "",
    category: book.category || "Biblical Studies",
    price: book.price || 0,
    originalCurrency: book.currency || "NGN", // Use the book's original currency
    image:
      book.image?.url || "https://via.placeholder.com/300x400?text=No+Image",
    description: book.description || "No description available",
    longDescription: book.longDescription || book.description || "",
    pages: book.pages || 0,
    rating: book.rating || 0,
    reviews: book.reviews?.length || 0,
    downloads: book.downloads || 0,
    duration: book.duration || "Not specified",
    format: book.format || ["PDF"],
    publishedDate: book.publishedDate || "",
    publisher: book.publisher || "",
    language: book.language || "",
    isbn: book.isbn || "",
    featured: book.featured || false,
    popular: book.popular || false,
    free: book.free || false,
    tags: book.tags || [],
    chapters: book.chapters || [],
  }));
};

export default function CompleteLibrary() {
  const {
    data: apiData,
    isLoading,
    refetch: refetchBooks,
  } = useGetBookAllQuery({});
  const { addToCart, isInCart, removeFromCart } = useCart();
  const { data: locationsData, refetch: refetchCurrencies } =
    useGetCurrenciesQuery({});

  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyData | null>(
    null
  );
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [selectedFormat, setSelectedFormat] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState("popular");
  const [showFilters, setShowFilters] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100000]);

  // Transform API data to ebooks
  const apiBooks = useMemo(
    () => (apiData?.success ? transformApiData(apiData) : []),
    [apiData]
  );

  // Load selected currency from localStorage
  useEffect(() => {
    if (locationsData?.length > 0) {
      const savedCurrency = localStorage.getItem("selectedCountry");
      if (savedCurrency) {
        try {
          const parsedCurrency = JSON.parse(savedCurrency);
          if (parsedCurrency && parsedCurrency.currency) {
            const matchedCurrency =
              locationsData.find(
                (loc: CurrencyData) => loc.currency === parsedCurrency.currency
              ) || parsedCurrency;
            setSelectedCurrency(matchedCurrency);
          } else {
            setSelectedCurrency(locationsData[0]);
          }
        } catch (e) {
          console.error("Error parsing saved currency:", e);
          setSelectedCurrency(locationsData[0]);
        }
      } else {
        setSelectedCurrency(locationsData[0]);
      }
    }
  }, [locationsData]);

  // Handle currency change
  const handleCurrencyChange = (currencyCode: string) => {
    const newCurrency = locationsData?.find(
      (c: CurrencyData) => c.currency === currencyCode
    );
    if (newCurrency) {
      setSelectedCurrency(newCurrency);
      localStorage.setItem("selectedCountry", JSON.stringify(newCurrency));
    }
  };

  // Handle refresh
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([refetchBooks(), refetchCurrencies()]);
    } catch (error) {
      console.error("Error refreshing:", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Calculate conversion rate between currencies
  const calculateConversionRate = useCallback(
    (fromCurrency: string, toCurrency: string): number => {
      if (fromCurrency === toCurrency) return 1;

      const fromData = locationsData?.find(
        (c: CurrencyData) => c.currency === fromCurrency
      );
      const toData = locationsData?.find(
        (c: CurrencyData) => c.currency === toCurrency
      );

      if (!fromData || !toData) return 1;

      // Convert from source currency to USD, then to target currency
      // If value is the amount of local currency per 1 USD
      if (fromData.value > 0 && toData.value > 0) {
        // 1 unit of fromCurrency = ? USD
        const usdValue = 1 / fromData.value;
        // Convert USD to toCurrency
        return usdValue * toData.value;
      }

      return 1;
    },
    [locationsData]
  );

  // Calculate price in selected currency
  const getConvertedPrice = useCallback(
    (price: number, originalCurrency: string): number => {
      if (!selectedCurrency || price === 0) return price;

      if (originalCurrency === selectedCurrency.currency) {
        return price;
      }

      const conversionRate = calculateConversionRate(
        originalCurrency,
        selectedCurrency.currency
      );
      return price * conversionRate;
    },
    [selectedCurrency, calculateConversionRate]
  );

  // Format currency display
  const formatCurrencyDisplay = useCallback(
    (price: number, currency: string): string => {
      if (price === 0) return "FREE";

      try {
        return new Intl.NumberFormat(currency === "NGN" ? "en-NG" : "en-US", {
          style: "currency",
          currency: currency,
          minimumFractionDigits: currency === "NGN" ? 0 : 2,
          maximumFractionDigits: currency === "NGN" ? 0 : 2,
        }).format(price);
      } catch (error) {
        console.error("Error formatting currency:", error);
        // Fallback formatting
        if (currency === "NGN") {
          return `₦${Math.round(price).toLocaleString()}`;
        } else {
          return `$${price.toFixed(2)}`;
        }
      }
    },
    []
  );

  // Get display price for book
  const getDisplayPrice = useCallback(
    (book: Book): string => {
      if (book.free || book.price === 0) {
        return "FREE";
      }

      const convertedPrice = getConvertedPrice(
        book.price,
        book.originalCurrency
      );
      return formatCurrencyDisplay(
        convertedPrice,
        selectedCurrency?.currency || "NGN"
      );
    },
    [getConvertedPrice, formatCurrencyDisplay, selectedCurrency]
  );

  // Calculate dynamic price range based on converted prices
  const priceRangeConfig = useMemo(() => {
    if (!apiBooks.length || !selectedCurrency) return { min: 0, max: 100000 };

    const convertedPrices = apiBooks.map((book) =>
      getConvertedPrice(book.price, book.originalCurrency)
    );

    if (convertedPrices.length === 0) return { min: 0, max: 100000 };

    const min = Math.floor(Math.min(...convertedPrices));
    const max = Math.ceil(Math.max(...convertedPrices));

    const paddedMax = max === min ? min + 1000 : Math.ceil(max * 1.1);

    return { min, max: paddedMax };
  }, [apiBooks, selectedCurrency, getConvertedPrice]);

  // Update price range when config changes
  useEffect(() => {
    if (priceRangeConfig.max > 0) {
      setPriceRange([priceRangeConfig.min, priceRangeConfig.max]);
    }
  }, [priceRangeConfig]);

  // Get button text based on price
  const getButtonText = (book: Book) => {
    if (book.price === 0 || book.free) {
      return "Get Free";
    }
    return "Add to Cart";
  };

  const handleAddToCart = useCallback(
    (book: Book, e: React.MouseEvent) => {
      e.stopPropagation();

      if (!isInCart(book.id)) {
        addToCart({
          id: book.id,
          title: book.title,
          author: book.author,
          price: book.price,
          image: book.image,
        });
      }
    },
    [addToCart, isInCart]
  );

  const handleRemoveFromCart = useCallback(
    (bookId: string, e: React.MouseEvent) => {
      e.stopPropagation();
      removeFromCart(bookId);
    },
    [removeFromCart]
  );

  const getCategoryColor = useCallback((category: string) => {
    const colors: Record<string, string> = {
      Parenting: "bg-blue-500/10 text-blue-400 border-blue-500/20",
      Marriage: "bg-purple-500/10 text-purple-400 border-purple-500/20",
      "Kids & Youth": "bg-green-500/10 text-green-400 border-green-500/20",
      Devotional: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
      "Biblical Studies": "bg-red-500/10 text-red-400 border-red-500/20",
      "Christian Living":
        "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
      Leadership: "bg-pink-500/10 text-pink-400 border-pink-500/20",
      Theology: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
      Prayer: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    };
    return (
      colors[category] || "bg-gray-500/10 text-gray-400 border-gray-500/20"
    );
  }, []);

  // Use useMemo for filteredBooks
  const filteredBooks = useMemo(() => {
    if (!apiBooks.length || !selectedCurrency) return [];

    let result = [...apiBooks];

    // Search filter
    if (debouncedSearchTerm) {
      const term = debouncedSearchTerm.toLowerCase();
      result = result.filter(
        (book) =>
          book.title.toLowerCase().includes(term) ||
          book.author.toLowerCase().includes(term) ||
          book.description.toLowerCase().includes(term) ||
          (book.tags &&
            book.tags.some((tag) => tag.toLowerCase().includes(term)))
      );
    }

    // Category filter
    if (selectedCategory !== "All Categories") {
      result = result.filter((book) => book.category === selectedCategory);
    }

    // Format filter
    if (selectedFormat.length > 0) {
      result = result.filter((book) =>
        selectedFormat.some((format) => book.format.includes(format))
      );
    }

    // Price filter based on converted prices
    result = result.filter((book) => {
      const convertedPrice = getConvertedPrice(
        book.price,
        book.originalCurrency
      );
      return convertedPrice >= priceRange[0] && convertedPrice <= priceRange[1];
    });

    // Sort based on converted prices or other criteria
    switch (sortBy) {
      case "popular":
        result.sort((a, b) => {
          if (a.popular && !b.popular) return -1;
          if (!a.popular && b.popular) return 1;
          return b.downloads - a.downloads;
        });
        break;
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
      case "newest":
        result.sort(
          (a, b) =>
            new Date(b.publishedDate).getTime() -
            new Date(a.publishedDate).getTime()
        );
        break;
      case "price-low":
        result.sort((a, b) => {
          const priceA = getConvertedPrice(a.price, a.originalCurrency);
          const priceB = getConvertedPrice(b.price, b.originalCurrency);
          return priceA - priceB;
        });
        break;
      case "price-high":
        result.sort((a, b) => {
          const priceA = getConvertedPrice(a.price, a.originalCurrency);
          const priceB = getConvertedPrice(b.price, b.originalCurrency);
          return priceB - priceA;
        });
        break;
    }

    return result;
  }, [
    debouncedSearchTerm,
    selectedCategory,
    selectedFormat,
    priceRange,
    sortBy,
    apiBooks,
    selectedCurrency,
    getConvertedPrice,
  ]);

  // Memoize derived values
  const apiCategories = useMemo(
    () => [
      "All Categories",
      ...new Set(apiBooks.map((book) => book.category).filter(Boolean)),
    ],
    [apiBooks]
  );

  // Utility function (e.g., in a file like utils.js)
  const createSlug = (name: any) => {
    return name
      .toLowerCase()
      .replace(/ /g, "-") // Replace spaces with hyphens
      .replace(/[^\w-]+/g, ""); // Remove all non-word characters (except hyphens)
  };

  // Price range display
  const priceRangeDisplay = useMemo(
    () =>
      formatCurrencyDisplay(priceRange[1], selectedCurrency?.currency || "NGN"),
    [priceRange, selectedCurrency, formatCurrencyDisplay]
  );

  const filteredBooksCount = filteredBooks.length;

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1b2e39]">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto"></div>
            <p className="text-white mt-4">Loading library...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1b2e39]">
      <Header />

      {/* Cart Button */}
      <div className="fixed bottom-6 right-6 z-30">
        <CartButton onClick={() => setShowCart(true)} />
      </div>

      {/* Cart Sidebar */}
      <CartSidebar isOpen={showCart} onClose={() => setShowCart(false)} />

      {/* Hero Section */}
      <div className="bg-[#13242e] border-b border-yellow-400/20">
        <div className="px-4 lg:px-6 py-12 md:py-20">
          <div className="text-center">
            <span className="inline-flex items-center px-4 py-2 rounded-full bg-yellow-500/10 text-yellow-400 text-sm font-semibold mb-4">
              <BookOpen className="w-4 h-4 mr-2" />
              Digital Library
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
              Complete <span className="text-yellow-400">Resource</span> Library
            </h1>
            <p className="text-gray-300 text-lg max-w-2xl mx-auto mb-8">
              Explore our extensive collection of faith-based ebooks,
              devotionals, and study guides designed to strengthen your
              family&apos;s spiritual journey.
            </p>

            {/* Currency Selector */}
            <div className="max-w-2xl mx-auto mb-6">
              <div className="flex items-center justify-center gap-4">
                <div className="hidden md:flex items-center gap-2">
                  <Globe className="w-5 h-5 text-yellow-400" />
                  <span className="text-gray-300">Display prices in:</span>
                </div>
                <Select
                  value={selectedCurrency?.currency}
                  onValueChange={handleCurrencyChange}
                >
                  <SelectTrigger className="w-48 bg-gray-800/50 border-gray-700 text-white rounded-full">
                    <SelectValue>
                      {selectedCurrency ? (
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">
                            {selectedCurrency.currency}
                          </span>
                          <span className="text-gray-400">
                            ({selectedCurrency.name})
                          </span>
                        </div>
                      ) : (
                        "Select Currency"
                      )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700 text-white rounded-full">
                    {locationsData?.map((currency: CurrencyData) => (
                      <SelectItem key={currency._id} value={currency.currency}>
                        <div className="flex items-center justify-between w-full">
                          <span>
                            {currency.currency} - {currency.name}
                          </span>
                          <span className="text-xs text-yellow-400">
                            1 USD = {currency.value} {currency.currency}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  onClick={handleRefresh}
                  variant="outline"
                  size="sm"
                  className="border-gray-700 text-gray-400 rounded-full hover:text-white hover:border-yellow-400/50"
                  disabled={isRefreshing}
                >
                  <RefreshCw
                    className={`w-4 h-4 mr-2 ${isRefreshing ? "animate-spin" : ""
                      }`}
                  />
                  Refresh
                </Button>
              </div>
            </div>

            {/* Search Bar */}
            <div className="max-w-2xl mx-auto">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search books, authors, or topics..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-gray-800/50 border border-gray-700/50 rounded-[40px] text-white placeholder-gray-500 focus:outline-none focus:border-yellow-400/50 transition-colors backdrop-blur-sm"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 lg:px-6 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <aside
            className={`lg:w-64 flex-shrink-0 ${showFilters ? "block" : "hidden lg:block"
              }`}
          >
            <div className="bg-gradient-to-b from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-700/50 p-6">
              {/* Mobile filter toggle */}
              <div className="lg:hidden flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-white">Filters</h3>
                <button
                  onClick={() => setShowFilters(false)}
                  className="text-gray-400 hover:text-white"
                >
                  ✕
                </button>
              </div>

              {/* Sort Options */}
              <div className="mb-6">
                <h4 className="font-semibold text-white mb-3">Sort By</h4>
                <div className="space-y-2 px-4">
                  {[
                    "popular",
                    "rating",
                    "newest",
                    "price-low",
                    "price-high",
                  ].map((option) => (
                    <button
                      key={option}
                      onClick={() => setSortBy(option)}
                      className={`w-full text-left px-3 py-2 rounded-[6px] transition-all ${sortBy === option
                          ? "bg-yellow-500 text-gray-900 font-semibold"
                          : "text-gray-300 hover:bg-white/5"
                        }`}
                    >
                      {option
                        .split("-")
                        .map(
                          (word) => word.charAt(0).toUpperCase() + word.slice(1)
                        )
                        .join(" ")}
                    </button>
                  ))}
                </div>
              </div>

              {/* Categories */}
              <div className="mb-6">
                <h4 className="font-semibold text-white mb-3">Categories</h4>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {apiCategories.map((category) => (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`w-full text-left px-3 py-2 rounded-[6px] transition-all ${selectedCategory === category
                          ? "bg-yellow-500/20 text-yellow-400 border border-yellow-400/20"
                          : "text-gray-300 hover:bg-white/5"
                        }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <h4 className="font-semibold text-white mb-3">Price Range</h4>
                <div className="px-2">
                  <input
                    type="range"
                    min={priceRangeConfig.min}
                    max={priceRangeConfig.max}
                    step={priceRangeConfig.max <= 1000 ? 0 : 100}
                    value={priceRange[1]}
                    onChange={(e) =>
                      setPriceRange([priceRange[0], parseInt(e.target.value)])
                    }
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-yellow-400"
                  />
                  <div className="flex justify-between text-sm text-gray-400 mt-2">
                    <span>
                      {formatCurrencyDisplay(
                        priceRangeConfig.min,
                        selectedCurrency?.currency || "NGN"
                      )}
                    </span>
                    <span>{priceRangeDisplay}</span>
                  </div>
                </div>
              </div>

              {/* Reset Filters */}
              <button
                onClick={() => {
                  setSelectedCategory("All Categories");
                  setSelectedFormat([]);
                  setPriceRange([priceRangeConfig.min, priceRangeConfig.max]);
                  setSortBy("popular");
                  setSearchTerm("");
                }}
                className="w-full py-2 text-center text-gray-400 hover:text-white border border-gray-700 rounded-full hover:border-gray-600 transition-colors"
              >
                Reset Filters
              </button>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            {/* Header Stats */}
            <div className="mb-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-white">
                    {filteredBooksCount} Resource
                    {filteredBooksCount !== 1 ? "s" : ""} Found
                  </h2>
                  <p className="text-gray-400">
                    {selectedCategory !== "All Categories" &&
                      `Category: ${selectedCategory}`}
                    {selectedFormat.length > 0 &&
                      ` • Format: ${selectedFormat.join(", ")}`}
                    {` • Price: ${formatCurrencyDisplay(
                      priceRange[0],
                      selectedCurrency?.currency || "NGN"
                    )} - ${priceRangeDisplay}`}
                  </p>
                </div>
                <button
                  onClick={() => setShowFilters(true)}
                  className="lg:hidden inline-flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-gray-700/50 rounded-lg text-gray-300 transition-colors"
                >
                  <Filter className="w-4 h-4" />
                  Filters
                </button>
              </div>
            </div>

            {/* Books Grid - REDESIGNED WITH SMALLER CARDS */}
            {filteredBooksCount === 0 ? (
              <div className="text-center py-16">
                <BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">
                  No books found
                </h3>
                <p className="text-gray-400">
                  Try adjusting your filters or search terms
                </p>
                <button
                  onClick={() => {
                    setSelectedCategory("All Categories");
                    setSelectedFormat([]);
                    setPriceRange([priceRangeConfig.min, priceRangeConfig.max]);
                    setSortBy("popular");
                    setSearchTerm("");
                  }}
                  className="mt-4 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold rounded-[6px] transition-colors"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredBooks.map((book) => {
                  const inCart = isInCart(book.id);
                  const displayPrice = getDisplayPrice(book);
                  const buttonText = getButtonText(book);

                  return (
                    // <Link key={book.id} to={`/book/${createSlug(book.title)}`}>
                      <div className="group cursor-pointer transform transition-all duration-500 hover:-translate-y-2 h-[440px]">
                        {/* REDESIGNED CARD - Image occupies full width and height */}
                        <div className="bg-gradient-to-b from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl overflow-hidden border border-gray-700/50 hover:border-yellow-400/50 transition-all duration-500 shadow-xl hover:shadow-2xl hover:shadow-yellow-500/10 relative h-full flex flex-col">
                          {/* Book Cover - Now occupies full card area */}
                          <div className="relative w-full h-48 bg-gradient-to-br from-gray-800 to-gray-900 overflow-hidden">
                            <img
                              src={book.image}
                              alt={book.title}
                              className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-700"
                              loading="lazy"
                            />

                            {/* Gradient overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

                            {/* Badges */}
                            <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
                              {book.featured && (
                                <span className="inline-flex items-center px-3 py-1 bg-gradient-to-r from-yellow-500 to-yellow-600 text-gray-900 text-xs font-bold rounded-full shadow-lg">
                                  <Award className="w-3 h-3 mr-1" />
                                  Featured
                                </span>
                              )}
                              {book.popular && (
                                <span className="inline-flex items-center px-3 py-1 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-bold rounded-full shadow-lg">
                                  <Users className="w-3 h-3 mr-1" />
                                  Popular
                                </span>
                              )}
                              {(book.price === 0 || book.free) && (
                                <span className="inline-flex items-center px-3 py-1 bg-gradient-to-r from-green-500 to-green-600 text-white text-xs font-bold rounded-full shadow-lg">
                                  FREE
                                </span>
                              )}
                            </div>

                            {/* View Details Button */}
                            <div className="absolute top-3 right-3 z-10">
                              <Link to={`/book/${createSlug(book.title)}`}>
                                <button className="inline-flex items-center px-3 py-1 bg-gradient-to-r from-blue-500/90 to-blue-600/90 text-white text-xs font-bold rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 hover:from-blue-400 hover:to-blue-500 shadow-lg backdrop-blur-sm">
                                  <Eye className="w-3 h-3 mr-1" />
                                  View Details
                                </button>
                              </Link>
                            </div>

                            {/* Category Badge */}
                            <div className="absolute bottom-3 left-3">
                              <span
                                className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold border backdrop-blur-sm ${getCategoryColor(
                                  book.category
                                )}`}
                              >
                                {book.category}
                              </span>
                            </div>

                            {/* Rating */}
                            <div className="absolute bottom-3 right-3 flex items-center gap-1 text-sm bg-black/50 backdrop-blur-sm px-2 py-1 rounded-full">
                              <Star className="w-3 h-3 text-yellow-400 fill-current" />
                              <span className="font-bold text-white text-xs">
                                {book.rating.toFixed(1)}
                              </span>
                              <span className="text-gray-300 text-xs">
                                ({book.reviews})
                              </span>
                            </div>
                          </div>

                          {/* Content Section - Compact below image */}
                          <div className="p-4 space-y-3 flex-grow">
                            {/* Title and Author */}
                            <div>
                              <h3 className="font-bold text-base text-white mb-1 line-clamp-2 group-hover:text-yellow-400 transition-colors duration-300">
                                {book.title}
                              </h3>
                              <p className="text-gray-400 text-sm">
                                by {book.author}
                              </p>
                            </div>

                            {/* Description */}
                            <p className="text-gray-300 text-sm line-clamp-2 flex-grow">
                              {book.description}
                            </p>

                            {/* Book Info */}
                            <div className="flex items-center justify-between text-xs text-gray-400 pt-2 border-t border-gray-700/30">
                              <span className="flex items-center gap-1">
                                <BookOpen className="w-3 h-3" />
                                {book.pages} pages
                              </span>
                            </div>
                          </div>

                          {/* Price & Action - Compact section */}
                          <div className="p-4 pt-0">
                            <div className="flex items-center justify-between pt-3 border-t border-gray-700/50">
                              <div>
                                <div className="text-lg font-bold text-yellow-400">
                                  {displayPrice}
                                </div>
                                <div className="text-xs text-gray-400">
                                  Lifetime access
                                </div>
                                {selectedCurrency &&
                                  book.originalCurrency &&
                                  book.originalCurrency !==
                                  selectedCurrency.currency && (
                                    <div className="text-xs text-gray-500 mt-1">
                                      {/* Converted from {book.originalCurrency} */}
                                    </div>
                                  )}
                              </div>

                              <div className="flex items-center gap-2">
                                {inCart ? (
                                  <button
                                    onClick={(e) =>
                                      handleRemoveFromCart(book.id, e)
                                    }
                                    className="px-2.5 py-1.5 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-400 hover:to-red-500 text-white font-semibold rounded-full shadow-md transition-all duration-300 transform hover:scale-105 flex items-center gap-2 text-sm"
                                  >
                                    Remove
                                  </button>
                                ) : (
                                  <button
                                    onClick={(e) => handleAddToCart(book, e)}
                                    className="px-2.5 py-1.5 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-gray-900 font-semibold rounded-full shadow-md transition-all duration-300 transform hover:scale-105 flex items-center gap-2 text-sm"
                                  >
                                    {buttonText}
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    // </Link>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>
      <Footer />
    </div>
  );
}
