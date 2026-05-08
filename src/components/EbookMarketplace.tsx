/* eslint-disable @typescript-eslint/no-explicit-any */

import { useState, useEffect } from "react";
import {
  BookOpen,
  Star,
  Users,
  FileText,
  Award,
  Eye,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useGetBookAllQuery } from "@/redux/features/ebooksApi/ebookApi";
import CartButton from "./CartButton";
import CartSidebar from "./CartSidebar";
import { useCart } from "@/cart/CartContext";
import { useGetCurrenciesQuery } from "@/redux/features/currencyApi/currencyApi";
import FavoriteButton from "./FavoriteButton";

interface Ebook {
  id: string;
  title: string;
  author: string;
  category: string;
  price: number;
  originalCurrency: string; // The currency the book is priced in
  image: string;
  description: string;
  pages: number;
  rating: number;
  reviews: number;
  format: string[];
  purchased?: boolean;
  featured?: boolean;
  popular?: boolean;
  free?: boolean;
}

interface CurrencyData {
  _id: string;
  name: string;
  currency: string;
  value: number; // Exchange rate from USD to this currency
  __v: number;
}

// Transform API data to match Ebook interface
const transformApiData = (apiData: any): Ebook[] => {
  if (!apiData?.success || !apiData.data) return [];

  return apiData.data.map((book: any) => ({
    id: book._id || book.id,
    title: book.name,
    author: book.author,
    category: book.category || "Biblical Studies",
    price: book.price || 0,
    originalCurrency: book.currency || "USD", // Assume books are priced in USD if not specified
    image:
      book.image?.url || "https://via.placeholder.com/300x400?text=No+Image",
    description:
      book.description || book.longDescription || "No description available",
    pages: book.pages || 0,
    rating: book.rating || 0,
    reviews: book.reviews?.length || 0,
    format: book.format || ["PDF"],
    purchased: false,
    featured: book.featured || false,
    popular: book.popular || false,
    free: book.free || book.price === 0,
  }));
};

export default function EbookMarketplace() {
  const {
    data: apiData,
    isLoading,
    error
  } = useGetBookAllQuery({});
  const { addToCart, isInCart, removeFromCart } = useCart();



  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [showCart, setShowCart] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyData | null>(
    null
  );


  const { data: locationsData } =
    useGetCurrenciesQuery({});

  // Transform API data to ebooks
  const ebooks = apiData?.success ? transformApiData(apiData) : [];

  // Load selected currency from localStorage
  useEffect(() => {
    if (locationsData?.length > 0) {
      const savedCurrency = localStorage.getItem("selectedCountry");

      if (savedCurrency) {
        try {
          const parsedCurrency = JSON.parse(savedCurrency);
          if (parsedCurrency && parsedCurrency.currency) {
            // Find the matching currency from locationsData to ensure we have the value field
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

  // Calculate base currency conversion rates
  const calculateConversionRate = (
    targetCurrency: CurrencyData | null,
    originalCurrency: string = "USD"
  ) => {
    if (!targetCurrency) return 1;

    // If book is already in the selected currency, no conversion needed
    if (originalCurrency === targetCurrency.currency) return 1;

    // Default case: Book in USD, convert to selected currency
    if (originalCurrency === "USD") {
      return targetCurrency.value; // 1 USD = targetCurrency.value in local currency
    }

    // If book is in NGN and we want to convert to USD
    if (originalCurrency === "NGN" && targetCurrency.currency === "USD") {
      const ngnCurrency = locationsData?.find(
        (c: CurrencyData) => c.currency === "NGN"
      );
      return ngnCurrency ? 1 / ngnCurrency.value : 1; // 1 NGN = 1/1450 USD
    }

    // If book is in NGN and we want to convert to another currency
    if (originalCurrency === "NGN") {
      const ngnCurrency = locationsData?.find(
        (c: CurrencyData) => c.currency === "NGN"
      );
      if (!ngnCurrency) return 1;

      // Convert NGN to USD first, then to target currency
      const usdValue = 1 / ngnCurrency.value;
      return usdValue * targetCurrency.value;
    }

    // Default fallback
    return 1;
  };

  // Calculate price based on selected currency
  const calculateLocalPrice = (
    price: number,
    originalCurrency: string = "USD"
  ): number => {
    if (!selectedCurrency || price === 0) return price;

    const conversionRate = calculateConversionRate(
      selectedCurrency,
      originalCurrency
    );

    // Convert price to local currency
    return price * conversionRate;
  };

  // Format currency based on selected country
  const formatCurrency = (price: number, originalCurrency: string = "USD") => {
    if (!selectedCurrency || price === undefined || price === null) {
      return "Price varies";
    }

    // If price is 0, return FREE
    if (price === 0) {
      return "FREE";
    }

    const { currency } = selectedCurrency;
    const localPrice = calculateLocalPrice(price, originalCurrency);

    // Format based on currency
    try {
      return new Intl.NumberFormat(currency === "NGN" ? "en-NG" : "en-US", {
        style: "currency",
        currency: currency,
        minimumFractionDigits: currency === "NGN" ? 0 : 2,
        maximumFractionDigits: currency === "NGN" ? 0 : 2,
      }).format(localPrice);
    } catch (error) {
      console.error("Error formatting currency:", error);
      // Fallback formatting
      if (currency === "NGN") {
        return `₦${Math.round(localPrice).toLocaleString()}`;
      } else {
        return `$${localPrice.toFixed(2)}`;
      }
    }
  };

  // Get display price for ebook
  const getDisplayPrice = (ebook: Ebook) => {
    // If ebook is marked as free, show FREE
    if (ebook.free || ebook.price === 0) {
      return "FREE";
    }

    // If price exists and is > 0, format it
    if (ebook.price && ebook.price > 0) {
      return formatCurrency(ebook.price, ebook.originalCurrency);
    }

    // Default fallback
    return "Price varies";
  };

  // Get button text based on price
  const getButtonText = (ebook: Ebook) => {
    if (ebook.price === 0 || ebook.free) {
      return "Get Free";
    }
    return "Add to Cart";
  };


  // Extract unique categories from ebooks
  const apiCategories = [...new Set(ebooks.map((book) => book.category))];
  const categories = ["All", ...apiCategories];

  // Filter ebooks based on selected category and search term
  const filteredEbooks = ebooks
    .filter(
      (ebook) =>
        selectedCategory === "All" || ebook.category === selectedCategory
    )
    .filter(
      (ebook) =>
        searchTerm === "" ||
        ebook.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ebook.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ebook.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

  const handleAddToCart = (ebook: Ebook, e: React.MouseEvent) => {
    e.stopPropagation();

    if (!isInCart(ebook.id)) {
      addToCart({
        id: ebook.id,
        title: ebook.title,
        author: ebook.author,
        price: ebook.price,
        image: ebook.image,
      });
    }
  };

  const createSlug = (name: any) => {
    return name
      .toLowerCase()
      .replace(/ /g, "-") // Replace spaces with hyphens
      .replace(/[^\w-]+/g, ""); // Remove all non-word characters (except hyphens)
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      Parenting: "bg-blue-500/10 text-blue-400 border-blue-500/20",
      Marriage: "bg-purple-500/10 text-purple-400 border-purple-500/20",
      "Kids & Youth": "bg-green-500/10 text-green-400 border-green-500/20",
      Devotional: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
      Youth: "bg-pink-500/10 text-pink-400 border-pink-500/20",
      Family: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
      "Biblical Studies": "bg-red-500/10 text-red-400 border-red-500/20",
      Prayer: "bg-purple-500/10 text-purple-400 border-purple-500/20",
      "Christian Living":
        "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
      Leadership: "bg-pink-500/10 text-pink-400 border-pink-500/20",
      Theology: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
    };
    return (
      colors[category] || "bg-gray-500/10 text-gray-400 border-gray-500/20"
    );
  };

  // Calculate stats for the header
  const totalEbooks = ebooks.length;
  const averageRating =
    totalEbooks > 0
      ? (
        ebooks.reduce((acc, ebook) => acc + ebook.rating, 0) / totalEbooks
      ).toFixed(1)
      : "0.0";
  const totalReviews = ebooks.reduce((acc, ebook) => acc + ebook.reviews, 0);
  console.log(averageRating, totalReviews);

  // Loading state
  if (isLoading) {
    return (
      <section
        id="ebooks"
        className="py-20 md:py-28 bg-gradient-to-b from-gray-700 to-gray-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto"></div>
          <p className="text-white mt-4">Loading ebooks...</p>
        </div>
      </section>
    );
  }

  // Error state
  if (error) {
    console.error("Error loading ebooks:", error);
    return (
      <section
        id="ebooks"
        className="py-20 md:py-28 bg-gradient-to-b from-gray-700 to-gray-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="text-red-400 mb-4">Error loading ebooks</div>
          <p className="text-gray-300">Please try again later</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-yellow-500 text-gray-900 rounded-lg hover:bg-yellow-600"
          >
            Reload Page
          </button>
        </div>
      </section>
    );
  }

  // Debug: Show data status
  if (!ebooks || ebooks.length === 0) {
    console.log("No ebooks available");
    return (
      <section
        id="ebooks"
        className="py-20 md:py-28 bg-gradient-to-b from-gray-700 to-gray-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">
            No ebooks available
          </h3>
          <p className="text-gray-400 mb-6">
            Check your API connection or database for books
          </p>
          <div className="text-left bg-gray-900/50 p-4 rounded-lg max-w-md mx-auto">
            <p className="text-sm text-gray-400 mb-2">Debug Info:</p>
            <p className="text-sm text-gray-300">
              API Success: {apiData?.success ? "Yes" : "No"}
              <br />
              Data Array: {apiData?.data?.length || 0} items
              <br />
              Categories: {categories.length - 1} found
              <br />
              Selected Currency:{" "}
              {selectedCurrency
                ? `${selectedCurrency.currency} (Rate: ${selectedCurrency.value})`
                : "None"}
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="ebooks"
      className="py-20 md:py-28 bg-[#1b2e39] to-gray-800"
    >
      {/* Special design */}

      <div className=" px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12 md:mb-16">
          <span className="inline-flex items-center px-4 py-2 rounded-full bg-yellow-500/10 text-yellow-400 text-sm font-semibold mb-4">
            <BookOpen className="w-4 h-4 mr-2" />
            Digital Library
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Faith-Based <span className="text-yellow-400">Ebooks</span> &
            Resources
          </h2>
          <p className="text-gray-300 text-lg max-w-2xl mx-auto">
            Discover expertly crafted Christian resources designed to strengthen
            families and nurture spiritual growth.
          </p>
        </div>

        {/* Search and Filter Bar */}
        <div className="mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex flex-wrap gap-2 md:gap-3">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${selectedCategory === category
                    ? "bg-yellow-500 text-gray-900 shadow-lg shadow-yellow-500/25"
                    : "bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white border border-transparent hover:border-white/10"
                  }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64">
            <input
              type="text"
              placeholder="Search ebooks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 pl-10 bg-white/5 border border-gray-700/50 rounded-[10px] text-gray-200 placeholder-gray-500 focus:outline-none focus:border-yellow-400/50 transition-colors"
            />
            <BookOpen className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          </div>
        </div>

        {/* Cart Button */}
        <div className="fixed bottom-6 right-6 z-30">
          <CartButton onClick={() => setShowCart(true)} />
        </div>

        {/* Cart Sidebar */}
        <CartSidebar isOpen={showCart} onClose={() => setShowCart(false)} />

        {/* Ebooks Grid */}
        {filteredEbooks.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">
              No ebooks found
            </h3>
            <p className="text-gray-400">
              {searchTerm
                ? `No results for "${searchTerm}" in ${selectedCategory === "All"
                  ? "all categories"
                  : selectedCategory
                }`
                : `No ebooks available in ${selectedCategory === "All"
                  ? "any category"
                  : `the ${selectedCategory} category`
                }`}
            </p>
            {selectedCategory !== "All" && (
              <button
                onClick={() => setSelectedCategory("All")}
                className="mt-4 px-4 py-2 bg-yellow-500 text-gray-900 rounded-lg hover:bg-yellow-600"
              >
                Show All Categories
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {filteredEbooks.map((ebook) => {
              const inCart = isInCart(ebook.id);
              const displayPrice = getDisplayPrice(ebook);
              const buttonText = getButtonText(ebook);

              return (

                <div className="group cursor-pointer transform transition-all duration-500 hover:-translate-y-2 h-[445px]">
                  {/* Ebook Card - COMPLETELY REDESIGNED */}
                  <div className="bg-gradient-to-b from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl overflow-hidden border border-gray-700/50 hover:border-yellow-400/50 transition-all duration-500 shadow-xl hover:shadow-2xl hover:shadow-yellow-500/10 relative h-full flex flex-col">
                    {/* Book Cover - Now occupies full width and height */}
                    <div className="relative w-full h-64 bg-gradient-to-br from-gray-800 to-gray-900 overflow-hidden">
                      <img
                        src={ebook.image}
                        alt={ebook.title}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-700"
                        loading="lazy"
                      />

                      {/* Gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

                      {/* Badges */}
                      <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
                        {ebook.featured && (
                          <span className="inline-flex items-center px-3 py-1 bg-gradient-to-r from-yellow-500 to-yellow-600 text-gray-900 text-xs font-bold rounded-full shadow-lg">
                            <Award className="w-3 h-3 mr-1" />
                            Featured
                          </span>
                        )}
                        {ebook.popular && (
                          <span className="inline-flex items-center px-3 py-1 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-bold rounded-full shadow-lg">
                            <Users className="w-3 h-3 mr-1" />
                            Popular
                          </span>
                        )}
                        {(ebook.price === 0 || ebook.free) && (
                          <span className="inline-flex items-center px-3 py-1 bg-gradient-to-r from-green-500 to-green-600 text-white text-xs font-bold rounded-full shadow-lg">
                            FREE
                          </span>
                        )}
                      </div>

                      {/* View Details Button */}
                      <div className="absolute top-3 right-3 z-10">
                        <Link to={`/book/${createSlug(ebook.title)}`}>
                          <button className="inline-flex items-center px-3 py-1 bg-gradient-to-r from-blue-500/90 to-blue-600/90 text-white text-xs font-bold rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 hover:from-blue-400 hover:to-blue-500 shadow-lg backdrop-blur-sm">
                            <Eye className="w-3 h-3 mr-1" />
                            View Details
                          </button>
                        </Link>
                      </div>

                      {/* Title and Author Overlay */}
                      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 via-black/60 to-transparent">
                        <h3 className="font-bold text-lg md:text-xl text-white mb-1 line-clamp-2 group-hover:text-yellow-400 transition-colors duration-300">
                          {ebook.title}
                        </h3>
                        <p className="text-gray-300 text-xs">
                          by {ebook.author}
                        </p>
                      </div>

                      {/* Favorite Button */}
                      <div className="absolute bottom-4 right-4 z-10">
                        <FavoriteButton bookId={ebook.id} size="sm" />
                      </div>
                    </div>

                    {/* Content Section - Smaller area below image */}
                    <div className="p-4 space-y-3 flex-grow">
                      {/* Category & Rating */}
                      <div className="flex items-center justify-between">
                        <span
                          className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold border backdrop-blur-sm ${getCategoryColor(
                            ebook.category
                          )}`}
                        >
                          {ebook.category}
                        </span>
                        <div className="flex items-center gap-1 text-sm">
                          <Star className="w-4 h-4 text-yellow-400 fill-current" />
                          <span className="font-bold text-white">
                            {ebook.rating.toFixed(1)}
                          </span>
                          <span className="text-gray-400">
                            ({ebook.reviews})
                          </span>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-gray-300 text-sm line-clamp-2 flex-grow">
                        {ebook.description}
                      </p>

                      {/* Info */}
                      <div className="flex items-center justify-between text-sm text-gray-400 pt-2">
                        <span className="flex items-center gap-1">
                          <FileText className="w-4 h-4" />
                          {ebook.pages} pages
                        </span>
                      </div>

                      {/* Price & Actions */}
                      <div className="flex flex-row items-center justify-between pt-4 border-t border-gray-700/50">
                        <div>
                          <div className="text-xl font-bold text-yellow-400">
                            {displayPrice}
                          </div>
                          <div className="text-xs text-gray-400">
                            Lifetime access
                          </div>
                          {selectedCurrency &&
                            ebook.originalCurrency &&
                            ebook.originalCurrency !==
                            selectedCurrency.currency && (
                              <div className="text-xs text-gray-500 mt-1">
                                {/* Converted from {ebook.originalCurrency} */}
                              </div>
                            )}
                        </div>

                        <div className="flex items-center gap-2">
                          <>
                            {inCart ? (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeFromCart(ebook.id);
                                }}
                                className="px-2.5 py-1.5 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-400 hover:to-red-500 text-white font-semibold rounded-full shadow-md transition-all duration-300 transform hover:scale-105 flex items-center gap-2 text-sm"
                              >
                                Remove
                              </button>
                            ) : (
                              <button
                                onClick={(e) => handleAddToCart(ebook, e)}
                                className="px-2.5 py-1.5 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-gray-900 font-semibold rounded-full shadow-md transition-all duration-300 transform hover:scale-105 flex items-center gap-2 text-sm"
                              >
                                {/* <ShoppingCart className="w-3 h-3 mr-1" /> */}
                                {buttonText}
                              </button>
                            )}
                          </>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Show total count */}
        {filteredEbooks.length > 0 && (
          <div className="mt-6 text-center text-gray-400 text-sm">
            Showing {filteredEbooks.length} of {ebooks.length} ebooks
            {selectedCategory !== "All" && ` in ${selectedCategory}`}
          </div>
        )}
      </div>
    </section>
  );
}
