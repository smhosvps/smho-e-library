/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback, useMemo } from "react";
import {
  ArrowLeft,
  BookOpen,
  Star,
  Share2,
  Tag,
  ChevronRight,
  Check,
  ShoppingCart,
  X,
  Globe,
  RefreshCw,
  Eye,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import Footer from "./components/Footer";
import Header from "./components/Header";
import {
  useGeteBookByNameQuery,
  useGetRelatedBooksByCategoryQuery,
} from "./redux/features/ebooksApi/ebookApi";
import { useCart } from "@/cart/CartContext";
import PreviewModal from "./components/PreviewModal";
import { useNotification } from "./components/notification/useNotification";
import { useGetCurrenciesQuery } from "./redux/features/currencyApi/currencyApi";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import RelatedBooksCarousel from "./components/RelatedBooksCarousel";
import CartSidebar from "./components/CartSidebar";
import CartButton from "./components/CartButton";
import AuthorModal from "./components/AuthorModal";
import { useGetAuthorByNameQuery } from "./redux/features/authorApi/authorApi";

interface Review {
  _id: string;
  user: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
  helpful: number;
}

interface Chapter {
  id: string;
  title: string;
  description: string;
  content: string;
  duration: string;
  freePreview: boolean;
}

interface CurrencyData {
  _id: string;
  name: string;
  currency: string;
  value: number;
  __v: number;
}

const cleanNameFromSlug = (slug: any) => {
  if (!slug) return "";
  const nameWithSpaces = slug.replace(/-/g, " ");
  return nameWithSpaces
    .toLowerCase()
    .split(" ")
    .map((word: any) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

export default function BookDetail() {
  const { name } = useParams();
  const [showAuthorModal, setShowAuthorModal] = useState(false);
  const cleanedName = cleanNameFromSlug(name);
  const navigate = useNavigate();
  const { addToCart, isInCart, removeFromCart } = useCart();
  const { showNotification, NotificationContainer } = useNotification();
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyData | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { data: locationsData, refetch: refetchCurrencies } = useGetCurrenciesQuery({});
  const {
    data: apiData,
    isLoading,
    error,
  } = useGeteBookByNameQuery(cleanedName);

  const [book, setBook] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "chapters" | "reviews">("overview");
  const [previewChapter, setPreviewChapter] = useState<Chapter | null>(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const { data: relatedBooksData, isLoading: isRelatedLoading } =
    useGetRelatedBooksByCategoryQuery(
      {
        category: book?.category || "",
        excludeId: book?.id,
      },
      { skip: !book?.category }
    );

  // Fetch author data dynamically when book is loaded
  const { data: authorData, isLoading: authorLoading } = useGetAuthorByNameQuery(book?.author || '', {
    skip: !book?.author,
  });


  const calculateAverageRating = (reviews: Review[]): number => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((total, review) => total + review.rating, 0);
    return sum / reviews.length;
  };

  useEffect(() => {
    if (apiData?.success && apiData.data) {
      const apiBook = apiData.data;
      const transformedBook: any = {
        id: apiBook._id,
        title: apiBook.name,
        author: apiBook.author,
        authorBio: apiBook.authorBio || "No biography available",
        category: apiBook.category || "Biblical Studies",
        subcategory: "",
        price: apiBook.price || 0,
        currency: apiBook.currency || "NGN",
        image: apiBook.image?.url || "https://via.placeholder.com/300x400?text=No+Image",
        description: apiBook.description || "No description available",
        longDescription: apiBook.longDescription || apiBook.description || "No detailed description available",
        pages: apiBook.pages || 0,
        rating: apiBook.rating || calculateAverageRating(apiBook.reviews || []),
        reviews:
          apiBook.reviews?.map((review: any) => ({
            _id: review._id,
            user: review.user,
            name: review.name,
            rating: review.rating,
            comment: review.comment,
            date: review.date,
            helpful: review.helpful || 0,
          })) || [],
        downloads: apiBook.downloads || 0,
        duration: apiBook.duration || "Not specified",
        format: apiBook.format || ["PDF"],
        publishedDate: apiBook.publishedDate || "Not available",
        publisher: apiBook.publisher || "Not specified",
        language: apiBook.language || "Not specified",
        isbn: apiBook.isbn || "Not available",
        featured: apiBook.featured || false,
        popular: apiBook.popular || false,
        free: apiBook.free || false,
        tags: apiBook.tags || [],
        chapters:
          apiBook.chapters?.map((chapter: any) => ({
            id: chapter._id,
            title: chapter.title,
            description: chapter.description,
            content: chapter.content,
            duration: chapter.duration,
            freePreview: chapter.freePreview || false,
          })) || [],
        relatedBooks: [],
      };
      setBook(transformedBook);
    }
  }, [apiData]);

  useEffect(() => {
    if (locationsData?.length > 0) {
      const savedCurrency = localStorage.getItem("selectedCountry");
      if (savedCurrency) {
        try {
          const parsedCurrency = JSON.parse(savedCurrency);
          if (parsedCurrency && parsedCurrency.currency) {
            const matchedCurrency =
              locationsData.find((loc: CurrencyData) => loc.currency === parsedCurrency.currency) || parsedCurrency;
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

  const handleCurrencyChange = (currencyCode: string) => {
    const newCurrency = locationsData?.find((c: CurrencyData) => c.currency === currencyCode);
    if (newCurrency) {
      setSelectedCurrency(newCurrency);
      localStorage.setItem("selectedCountry", JSON.stringify(newCurrency));
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refetchCurrencies();
    } catch (error) {
      console.error("Error refreshing currencies:", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const calculateConversionRate = useCallback(
    (fromCurrency: string, toCurrency: string): number => {
      if (fromCurrency === toCurrency) return 1;
      const fromData = locationsData?.find((c: CurrencyData) => c.currency === fromCurrency);
      const toData = locationsData?.find((c: CurrencyData) => c.currency === toCurrency);
      if (!fromData || !toData) return 1;
      if (fromData.value > 0 && toData.value > 0) {
        const usdValue = 1 / fromData.value;
        return usdValue * toData.value;
      }
      return 1;
    },
    [locationsData]
  );

  const getConvertedPrice = useCallback(
    (price: number, originalCurrency: string): number => {
      if (!selectedCurrency || price === 0) return price;
      if (originalCurrency === selectedCurrency.currency) return price;
      const conversionRate = calculateConversionRate(originalCurrency, selectedCurrency.currency);
      return price * conversionRate;
    },
    [selectedCurrency, calculateConversionRate]
  );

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
        if (currency === "NGN") {
          return `₦${Math.round(price).toLocaleString()}`;
        } else {
          return `$${price.toFixed(2)}`;
        }
      }
    },
    []
  );

  const getDisplayPrice = useCallback(
    (price: number, originalCurrency: string): string => {
      if (price === 0) return "FREE";
      const convertedPrice = getConvertedPrice(price, originalCurrency);
      return formatCurrencyDisplay(convertedPrice, selectedCurrency?.currency || originalCurrency);
    },
    [getConvertedPrice, formatCurrencyDisplay, selectedCurrency]
  );

  const getOriginalPriceDisplay = useCallback(
    (price: number, originalCurrency: string): string => {
      if (price === 0) return "FREE";
      return formatCurrencyDisplay(price, originalCurrency);
    },
    [formatCurrencyDisplay]
  );

  const needsConversion = useMemo(() => {
    if (!book || !selectedCurrency) return false;
    return book.currency !== selectedCurrency.currency && book.price > 0;
  }, [book, selectedCurrency]);

  const formatPrice = useCallback(
    (price: number, currency: string) => getDisplayPrice(price, currency),
    [getDisplayPrice]
  );

  const handleAddToCart = (book: any) => {
    if (!isInCart(book.id)) {
      addToCart({
        id: book.id,
        title: book.title,
        author: book.author,
        price: book.price,
        image: book.image,
      });
      showNotification(`"${book.title}" has been added to your cart!`, "success");
    } else {
      showNotification(`"${book.title}" is already in your cart!`, "info");
    }
  };

  const handleRemoveFromCart = (id: string, title: string) => {
    removeFromCart(id);
    showNotification(`"${title}" has been removed from your cart!`, "success");
  };

  const handlePurchase = () => {
    if (book) {
      if (!isInCart(book.id)) {
        handleAddToCart(book);
      }
      navigate("/checkout");
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: book?.title,
          text: book?.description,
          url: window.location.href,
        });
        showNotification("Book shared successfully!", "success");
      } catch (error) {
        if ((error as any).name !== "AbortError") {
          showNotification("Failed to share book. Please try again.", "error");
        }
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      showNotification("Link copied to clipboard!", "success");
    }
  };

  const handlePreview = (chapterId: string) => {
    if (book) {
      const chapter = book.chapters.find((ch: any) => ch.id === chapterId);
      if (chapter) {
        setPreviewChapter(chapter);
        setShowPreviewModal(true);
      } else {
        showNotification("Chapter preview not available.", "error");
      }
    }
  };

  const handlePurchaseFromModal = (bookToPurchase: {
    id: string;
    title: string;
    author: string;
    price: number;
    image: string;
    currency: string;
    free?: boolean;
  }) => {
    if (!isInCart(bookToPurchase.id)) {
      addToCart({
        id: bookToPurchase.id,
        title: bookToPurchase.title,
        author: bookToPurchase.author,
        price: bookToPurchase.price,
        image: bookToPurchase.image,
      });
      showNotification(`"${bookToPurchase.title}" has been added to your cart!`, "success");
    } else {
      showNotification(`"${bookToPurchase.title}" is already in your cart!`, "info");
    }
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch (error) {
      console.error("Error formatting date:", error);
      return dateString;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-gray-400 text-sm sm:text-base">Loading book details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-red-400 mb-4 text-base sm:text-xl">Error loading book details</div>
          <p className="text-gray-400 mb-6 text-sm sm:text-base">Please try again later</p>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-yellow-400 hover:text-yellow-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            Back to Library
          </button>
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-gray-400 mb-4 text-sm sm:text-base">Book not found</p>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-yellow-400 hover:text-yellow-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            Back to Library
          </button>
        </div>
      </div>
    );
  }

  const inCart = isInCart(book.id);

  return (
    <div className="min-h-screen bg-[#1b2e39]">
      <Header />
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30">
        <CartButton onClick={() => setShowCart(true)} />
      </div>
      <CartSidebar isOpen={showCart} onClose={() => setShowCart(false)} />
      <NotificationContainer />

      <PreviewModal
        isOpen={showPreviewModal}
        onClose={() => setShowPreviewModal(false)}
        chapter={previewChapter}
        book={
          book
            ? {
                id: book.id,
                title: book.title,
                author: book.author,
                price: book.price,
                currency: book.currency,
                image: book.image,
                free: book.free || book.price === 0,
              }
            : null
        }
        onPurchase={handlePurchaseFromModal}
        isInCart={isInCart(book?.id || "")}
        onViewCart={() => navigate("/checkout")}
      />

      {/* Currency selector and back button row */}
      <div className="border-b border-gray-700/50">
        <div className="px-3 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-1 sm:gap-2 text-gray-300 hover:text-white transition-colors self-start text-sm sm:text-base"
            >
              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              Back to Library
            </button>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <div className="flex items-center gap-1 sm:gap-2">
                <Globe className="w-3 h-3 sm:w-4 sm:h-4 hidden sm:inline-block text-yellow-400" />
                <span className="text-xs sm:text-sm text-gray-300">Display prices in:</span>
              </div>
              <Select value={selectedCurrency?.currency} onValueChange={handleCurrencyChange}>
                <SelectTrigger className="w-40 sm:w-48 bg-gray-800/50 border-gray-700 rounded-[6px] text-white text-xs sm:text-sm h-8 sm:h-9">
                  <SelectValue>
                    {selectedCurrency ? (
                      <div className="flex items-center gap-1 sm:gap-2">
                        <span className="font-medium text-xs sm:text-sm">{selectedCurrency.currency}</span>
                      </div>
                    ) : (
                      "Select Currency"
                    )}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700 text-white rounded-[6px]">
                  {locationsData?.map((currency: CurrencyData) => (
                    <SelectItem key={currency._id} value={currency.currency} className="text-xs sm:text-sm">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-1">
                        <span>
                          {currency.currency} - {currency.name}
                        </span>
                        <span className="text-xs text-yellow-400">
                          1 USD = {currency.value.toFixed(2)}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <button
                onClick={handleRefresh}
                className="p-1.5 hover:bg-white/10 transition-colors rounded-[6px]"
                title="Refresh currencies"
                disabled={isRefreshing}
              >
                <RefreshCw className={`w-3 h-3 sm:w-4 sm:h-4 text-gray-400 ${isRefreshing ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="px-3 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Left Column - Book Info */}
          <div className="lg:col-span-2 space-y-6 sm:space-y-8">
            {/* Book Header */}
            <div className="mb-4 sm:mb-6 lg:mb-8">
              <div className="flex flex-wrap items-center gap-2 mb-3 sm:mb-4">
                <span className="inline-flex px-2 sm:px-3 py-0.5 sm:py-1 bg-yellow-500/10 text-yellow-400 rounded-full text-xs sm:text-sm font-semibold border border-yellow-400/20">
                  {book.category}
                </span>
                {book.featured && (
                  <span className="inline-flex items-center px-2 sm:px-3 py-0.5 sm:py-1 bg-gradient-to-r from-yellow-500 to-yellow-600 text-gray-900 rounded-full text-xs sm:text-sm font-bold">
                    <Star className="w-3 h-3 mr-1" />
                    Featured
                  </span>
                )}
                {book.popular && (
                  <span className="inline-flex items-center px-2 sm:px-3 py-0.5 sm:py-1 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-full text-xs sm:text-sm font-bold">
                    Popular
                  </span>
                )}
                {book.free && (
                  <span className="inline-flex items-center px-2 sm:px-3 py-0.5 sm:py-1 bg-green-500/20 text-green-400 rounded-full text-xs sm:text-sm font-semibold border border-green-500/20">
                    Free Resource
                  </span>
                )}
                {book.price === 0 && !book.free && (
                  <span className="inline-flex items-center px-2 sm:px-3 py-0.5 sm:py-1 bg-green-500/20 text-green-400 rounded-full text-xs sm:text-sm font-semibold border border-green-500/20">
                    FREE
                  </span>
                )}
              </div>

              <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-3 sm:mb-4">
                {book.title}
              </h1>

              <div className="flex flex-wrap items-center gap-3 sm:gap-6 mb-4 sm:mb-6">
                <div className="flex items-center gap-1 sm:gap-2">
                  <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-400" />
                  <span className="text-sm sm:text-base md:text-lg font-bold text-white">{book.author}</span>
                </div>
                <div className="flex items-center gap-1 sm:gap-2">
                  <Star className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-400 fill-current" />
                  <span className="text-sm sm:text-base md:text-lg font-bold text-white">{book.rating.toFixed(1)}</span>
                </div>
              </div>

              <p className="text-gray-300 text-sm sm:text-base md:text-lg leading-relaxed">
                {book.description}
              </p>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-700/50 mb-6 sm:mb-8">
              <div className="flex gap-3 sm:gap-6 overflow-x-auto pb-0">
                {["overview", "chapters", "reviews"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab as any)}
                    className={`pb-2 sm:pb-4 px-1 text-sm sm:text-base md:text-lg font-medium transition-colors border-b-2 whitespace-nowrap ${
                      activeTab === tab
                        ? "text-yellow-400 border-yellow-400"
                        : "text-gray-400 border-transparent hover:text-gray-300"
                    }`}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Overview */}
            {activeTab === "overview" && (
              <div className="space-y-5 sm:space-y-6">
                <div>
                  <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-white mb-3 sm:mb-4">About This Book</h3>
                  <p className="text-gray-300 whitespace-pre-line leading-relaxed text-sm sm:text-base">
                    {book.longDescription}
                  </p>
                </div>

                {book.chapters.length > 0 && (
                  <div>
                    <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-white mb-3 sm:mb-4">
                      Table of Contents (Preview)
                    </h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                      {book.chapters.slice(0, 6).map((chapter: any) => (
                        <li key={chapter.id} className="flex items-start gap-2 sm:gap-3">
                          <Check className="w-4 h-4 sm:w-5 sm:h-5 text-green-400 mt-0.5 flex-shrink-0" />
                          <span className="text-gray-300 text-sm sm:text-base">{chapter.title}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-white mb-3 sm:mb-4">Book Details</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                    <div className="bg-[#13242e] rounded-xl p-3 sm:p-4">
                      <div className="text-xs sm:text-sm text-gray-400">Pages</div>
                      <div className="text-base sm:text-lg font-bold text-white">{book.pages}</div>
                    </div>
                    <div className="bg-[#13242e] rounded-xl p-3 sm:p-4">
                      <div className="text-xs sm:text-sm text-gray-400">Duration</div>
                      <div className="text-base sm:text-lg font-bold text-white">{book.duration}</div>
                    </div>
                    <div className="bg-[#13242e] rounded-xl p-3 sm:p-4">
                      <div className="text-xs sm:text-sm text-gray-400">Language</div>
                      <div className="text-base sm:text-lg font-bold text-white">{book.language}</div>
                    </div>
                    <div className="bg-[#13242e] rounded-xl p-3 sm:p-4">
                      <div className="text-xs sm:text-sm text-gray-400">Publisher</div>
                      <div className="text-base sm:text-lg font-bold text-white">{book.publisher}</div>
                    </div>
                    <div className="bg-[#13242e] rounded-xl p-3 sm:p-4">
                      <div className="text-xs sm:text-sm text-gray-400">Published Date</div>
                      <div className="text-base sm:text-lg font-bold text-white">{formatDate(book.publishedDate)}</div>
                    </div>
                    <div className="bg-[#13242e] rounded-xl p-3 sm:p-4">
                      <div className="text-xs sm:text-sm text-gray-400">ISBN</div>
                      <div className="text-base sm:text-lg font-bold text-white">{book.isbn}</div>
                    </div>
                    <div className="bg-[#13242e] rounded-xl p-3 sm:p-4">
                      <div className="text-xs sm:text-sm text-gray-400">Original Currency</div>
                      <div className="text-base sm:text-lg font-bold text-white">{book.currency}</div>
                    </div>
                  </div>
                </div>

                {book.tags.length > 0 && (
                  <div>
                    <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-white mb-3 sm:mb-4">Topics Covered</h3>
                    <div className="flex flex-wrap gap-2">
                      {book.tags.map((tag: any) => (
                        <span
                          key={tag}
                          className="inline-flex text-xs sm:text-sm items-center px-2 sm:px-3 py-1 sm:py-2 bg-gray-800/50 text-gray-300 rounded-full border border-gray-700/50"
                        >
                          <Tag className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Tab Chapters */}
            {activeTab === "chapters" && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-white">Table of Contents</h3>
                  <span className="text-xs sm:text-sm text-gray-400 bg-gray-800/50 px-2 sm:px-3 py-1 rounded-full self-start">
                    {book.chapters.length} {book.chapters.length === 1 ? "chapter" : "chapters"}
                  </span>
                </div>

                {book.chapters.length > 0 ? (
                  <div className="space-y-3">
                    {book.chapters.map((chapter: any, index: any) => (
                      <div
                        key={chapter.id}
                        className="bg-[#13242e] rounded-xl p-3 sm:p-4 md:p-5 border border-gray-700/50 hover:border-yellow-400/30 transition-all duration-300 group"
                      >
                        <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4">
                          <div className="flex-1 w-full">
                            <div className="flex flex-wrap items-start gap-2 mb-1 sm:mb-2">
                              <div className="flex-shrink-0 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 flex items-center justify-center text-xs sm:text-sm font-bold text-yellow-400 border border-yellow-400/20">
                                {index + 1}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className="font-semibold text-white text-sm sm:text-base md:text-lg truncate">
                                    {chapter.title}
                                  </h4>
                                  {chapter.freePreview && (
                                    <span className="inline-flex items-center px-1.5 py-0.5 sm:px-2 sm:py-0.5 bg-green-500/20 text-green-400 text-xs rounded-full border border-green-500/20 whitespace-nowrap">
                                      <Eye className="w-2 h-2 sm:w-3 sm:h-3 mr-1" />
                                      Free Preview
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <p className="text-gray-400 text-xs sm:text-sm leading-relaxed ml-7 sm:ml-8 line-clamp-2 sm:line-clamp-3">
                              {chapter.description || "No description available"}
                            </p>
                          </div>
                          <div className="flex flex-row sm:flex-col items-center sm:items-end gap-2 sm:gap-3 w-full sm:w-auto justify-end mt-2 sm:mt-0">
                            {chapter.freePreview && (
                              <button
                                onClick={() => handlePreview(chapter.id)}
                                className="w-full sm:w-auto px-3 py-1.5 sm:px-4 sm:py-2 bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 hover:from-yellow-500 hover:to-yellow-600 border border-yellow-400/20 hover:border-yellow-400 text-yellow-400 hover:text-gray-900 font-semibold rounded-full text-xs sm:text-sm transition-all duration-300 flex items-center justify-center gap-1 sm:gap-2"
                              >
                                <Eye className="w-3 h-3 sm:w-4 sm:h-4" />
                                <span className="hidden xs:inline">Preview</span>
                                <span className="xs:hidden">Preview</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10 sm:py-12 bg-gray-800/30 rounded-xl border border-gray-700/50">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 bg-yellow-500/10 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                      <BookOpen className="w-6 h-6 sm:w-8 sm:h-8 text-yellow-400" />
                    </div>
                    <h4 className="text-base sm:text-lg font-semibold text-white mb-2">No Chapters Available</h4>
                    <p className="text-gray-400 text-xs sm:text-sm max-w-md mx-auto px-4">
                      This book doesn't have any chapters yet. Check back later!
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Tab Reviews */}
            {activeTab === "reviews" && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-white">Customer Reviews ({book.reviews.length})</h3>
                </div>

                <div className="bg-[#13242e] rounded-xl p-4 sm:p-6 border border-gray-700/50">
                  <div className="flex flex-col lg:flex-row items-start lg:items-center gap-6 lg:gap-10">
                    <div className="flex flex-row lg:flex-col items-center lg:items-start gap-4 lg:gap-2 w-full lg:w-auto">
                      <div className="flex items-center gap-3">
                        <div className="text-3xl sm:text-4xl font-bold text-white">{book.rating.toFixed(1)}</div>
                        <div className="flex flex-col">
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-3 h-3 sm:w-4 sm:h-4 ${
                                  star <= Math.floor(book.rating) ? "text-yellow-400 fill-current" : "text-gray-600"
                                }`}
                              />
                            ))}
                          </div>
                          <div className="text-gray-400 text-xs sm:text-sm mt-1">
                            {book.reviews.length} {book.reviews.length === 1 ? "review" : "reviews"}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex-1 w-full">
                      <div className="space-y-2">
                        {[5, 4, 3, 2, 1].map((rating) => {
                          const count = book.reviews.filter((r: any) => Math.round(r.rating) === rating).length;
                          const percentage = book.reviews.length > 0 ? (count / book.reviews.length) * 100 : 0;
                          return (
                            <div key={rating} className="flex items-center gap-2">
                              <span className="text-gray-400 text-xs sm:text-sm w-12 sm:w-16">
                                {rating} {rating === 1 ? "star" : "stars"}
                              </span>
                              <div className="flex-1 h-1.5 sm:h-2 bg-gray-700 rounded-full overflow-hidden">
                                <div className="h-full bg-yellow-400 transition-all duration-500" style={{ width: `${percentage}%` }} />
                              </div>
                              <span className="text-gray-400 text-xs sm:text-sm w-12 text-right">{percentage.toFixed(0)}%</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  {book.reviews.length > 0 ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {book.reviews.map((review: any) => (
                        <div
                          key={review._id}
                          className="bg-gray-800/30 rounded-xl p-4 sm:p-5 border border-gray-700/50 hover:border-gray-600/50 transition-all duration-300"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                            <div className="flex items-start gap-3">
                              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-blue-500/20 to-blue-600/20 flex items-center justify-center flex-shrink-0 border border-yellow-400/20">
                                <span className="text-sm sm:text-base font-semibold text-white">
                                  {review.name?.charAt(0) || "U"}
                                </span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                                  <h4 className="font-semibold text-white text-sm sm:text-base truncate">
                                    {review.name || "Anonymous"}
                                  </h4>
                                  <span className="text-gray-500 text-xs">{formatDate(review.date)}</span>
                                </div>
                                <div className="flex items-center gap-1 mt-1">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                      key={star}
                                      className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${
                                        star <= review.rating ? "text-yellow-400 fill-current" : "text-gray-600"
                                      }`}
                                    />
                                  ))}
                                  <span className="text-gray-400 text-xs ml-1">{review.rating.toFixed(1)}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="pl-10 sm:pl-12">
                            <p className="text-gray-300 text-xs sm:text-sm leading-relaxed line-clamp-3 hover:line-clamp-none transition-all">
                              {review.comment}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-10 sm:py-12 bg-[#13242e] rounded-xl border border-gray-700/50">
                      <div className="w-12 h-12 sm:w-16 sm:h-16 bg-yellow-500/10 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                        <Star className="w-6 h-6 sm:w-8 sm:h-8 text-yellow-400" />
                      </div>
                      <h4 className="text-base sm:text-lg font-semibold text-white mb-2">No Reviews Yet</h4>
                      <p className="text-gray-400 text-xs sm:text-sm max-w-md mx-auto px-4">
                        Be the first to share your thoughts about this book!
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* About the Author - with dynamic author image and bio */}
            <div className="bg-[#13242e] rounded-2xl p-5 sm:p-6 md:p-8 border border-gray-700/50">
              <h3 className="text-lg sm:text-xl font-bold text-white mb-4 flex items-center gap-2">About the Author</h3>
              <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6">
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-blue-500/20 to-blue-600/20 flex items-center justify-center border-2 border-yellow-400/20 overflow-hidden">
                    {authorLoading ? (
                      <div className="w-full h-full animate-pulse bg-gray-700" />
                    ) : authorData?.image ? (
                      <img
                        src={authorData.image}
                        alt={book.author}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img
                        src="https://img.freepik.com/free-vector/businessman-character-avatar-isolated_24877-60111.jpg"
                        alt={book.author}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-white text-base sm:text-lg mb-2">{book.author}</h4>
                  <p className="text-gray-300 text-sm sm:text-base leading-relaxed line-clamp-3">
                    {authorData?.bio || book.authorBio || "No biography available for this author."}
                  </p>
                  {(authorData?.bio?.length > 200 || book.authorBio?.length > 200) && (
                    <button
                      onClick={() => setShowAuthorModal(true)}
                      className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 rounded-[6px] transition-all text-xs sm:text-sm font-medium group"
                    >
                      <span>Read More About {book.author.split(" ")[0]}</span>
                      <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Purchase Card and Formats */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              {/* Book Preview Image */}
              <div className="bg-[#13242e] rounded-2xl p-4 sm:p-5 md:p-6 border border-gray-700/50 mb-5 sm:mb-6">
                <div className="w-full rounded-xl bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center mb-4 sm:mb-6 overflow-hidden">
                  <img src={book.image} alt={book.title} className="w-full h-auto object-cover" />
                </div>

                <div className="space-y-3">
                  <div className="text-center py-3 sm:py-4 border-t border-gray-700/50">
                    <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-yellow-400 mb-1 sm:mb-2">
                      {formatPrice(book.price, book.currency)}
                    </div>
                    {needsConversion && (
                      <div className="text-xs sm:text-sm text-gray-400 mb-1">
                        {getOriginalPriceDisplay(book.price, book.currency)} originally
                      </div>
                    )}
                    {book.price > 0 && <div className="text-xs sm:text-sm text-gray-400">One-time purchase</div>}
                  </div>

                  <div className="space-y-2 sm:space-y-3">
                    {inCart ? (
                      <>
                        <button
                          onClick={handlePurchase}
                          className="w-full py-3 sm:py-4 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-gray-900 font-bold rounded-full shadow-md transition-all active:scale-95"
                        >
                          Proceed to Checkout
                        </button>
                        <button
                          onClick={() => handleRemoveFromCart(book.id, book.title)}
                          className="w-full py-3 sm:py-4 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 font-semibold rounded-full transition-colors flex items-center justify-center gap-2"
                        >
                          <X className="w-4 h-4 sm:w-5 sm:h-5" />
                          Remove from Cart
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={handlePurchase}
                          className="w-full py-3 sm:py-4 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-gray-900 font-bold rounded-full shadow-md transition-all active:scale-95"
                        >
                          Buy Now
                        </button>
                        <button
                          onClick={() => handleAddToCart(book)}
                          className="w-full py-3 sm:py-4 bg-gray-800/50 hover:bg-gray-700/50 border border-gray-700/50 text-white font-semibold rounded-full transition-colors flex items-center justify-center gap-2"
                        >
                          <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
                          Add to Cart
                        </button>
                      </>
                    )}
                  </div>

                  <div className="flex gap-3 pt-3 sm:pt-4 border-t border-gray-700/50">
                    <button
                      onClick={handleShare}
                      className="flex-1 py-2 sm:py-3 bg-gray-800/50 hover:bg-gray-700/50 text-gray-300 rounded-full transition-colors flex items-center justify-center gap-2 text-sm sm:text-base"
                    >
                      <Share2 className="w-4 h-4 sm:w-5 sm:h-5" />
                      Share
                    </button>
                  </div>
                </div>
              </div>

              {/* Available Formats Card */}
              {book.format && book.format.length > 0 && (
                <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl p-4 sm:p-5 md:p-6 border border-gray-700/50 mb-5 sm:mb-6">
                  <h4 className="font-semibold text-white mb-3 sm:mb-4 text-base sm:text-lg flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-yellow-400" />
                    Available Formats
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {book.format.map((fmt: string, idx: number) => (
                      <span
                        key={idx}
                        className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20"
                      >
                        {fmt}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-gray-400 mt-3">
                    You can access this book in all listed formats after purchase.
                  </p>
                </div>
              )}

              {/* What's Included */}
              <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl p-4 sm:p-5 md:p-6 border border-gray-700/50">
                <h4 className="font-semibold text-white mb-3 sm:mb-4 text-base sm:text-lg">What's Included</h4>
                <ul className="space-y-2 sm:space-y-3">
                  <li className="flex items-center gap-2 sm:gap-3 text-sm sm:text-base">
                    <Check className="w-4 h-4 sm:w-5 sm:h-5 text-green-400 flex-shrink-0" />
                    <span className="text-gray-300">Lifetime access</span>
                  </li>
                  <li className="flex items-center gap-2 sm:gap-3 text-sm sm:text-base">
                    <Check className="w-4 h-4 sm:w-5 sm:h-5 text-green-400 flex-shrink-0" />
                    <span className="text-gray-300">All formats included</span>
                  </li>
                  <li className="flex items-center gap-2 sm:gap-3 text-sm sm:text-base">
                    <Check className="w-4 h-4 sm:w-5 sm:h-5 text-green-400 flex-shrink-0" />
                    <span className="text-gray-300">Free chapter previews</span>
                  </li>
                  {book.price === 0 && (
                    <li className="flex items-center gap-2 sm:gap-3 text-sm sm:text-base">
                      <Check className="w-4 h-4 sm:w-5 sm:h-5 text-green-400 flex-shrink-0" />
                      <span className="text-gray-300">Completely free</span>
                    </li>
                  )}
                  <li className="flex items-center gap-2 sm:gap-3 text-sm sm:text-base">
                    <Check className="w-4 h-4 sm:w-5 sm:h-5 text-green-400 flex-shrink-0" />
                    <span className="text-gray-300">High-quality content</span>
                  </li>
                  {needsConversion && (
                    <li className="flex items-center gap-2 sm:gap-3 text-sm sm:text-base">
                      <Check className="w-4 h-4 sm:w-5 sm:h-5 text-green-400 flex-shrink-0" />
                      <span className="text-gray-300">Price shown in {selectedCurrency?.currency}</span>
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Related Books Section */}
        <div className="mt-12 sm:mt-16">
          <div className="flex flex-col sm:flex-row items-center justify-between mb-5 sm:mb-8 gap-3">
            <h2 className="text-xl sm:text-2xl font-bold text-white">You Might Also Like</h2>
            <button
              onClick={() => navigate("/all-books")}
              className="text-yellow-400 hover:text-yellow-300 transition-colors flex items-center gap-1 sm:gap-2 text-sm sm:text-base"
            >
              View All Books
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
          <RelatedBooksCarousel
            books={relatedBooksData?.data || []}
            isLoading={isRelatedLoading}
            selectedCurrency={selectedCurrency}
            getDisplayPrice={getDisplayPrice}
            needsConversion={needsConversion}
            formatCurrencyDisplay={formatCurrencyDisplay}
            bookCurrency={book?.currency}
            onAddToCart={(relatedBook: any) => {
              handleAddToCart({
                id: relatedBook._id,
                title: relatedBook.name,
                author: relatedBook.author,
                price: relatedBook.price,
                image: relatedBook.image?.url || "",
                currency: relatedBook.currency,
                authorBio: "",
                subcategory: "",
                description: "",
                longDescription: "",
                pages: 0,
                rating: relatedBook.rating || 0,
                reviews: [],
                downloads: 0,
                duration: "",
                format: [],
                publishedDate: "",
                publisher: "",
                language: "",
                isbn: "",
                tags: [],
                chapters: [],
                relatedBooks: [],
                category: relatedBook.category || "",
              });
            }}
            onRemoveFromCart={(id, title) => {
              removeFromCart(id);
              showNotification(`"${title}" has been removed from your cart!`, "success");
            }}
          />
        </div>
      </div>
      <Footer />

      <AuthorModal
        isOpen={showAuthorModal}
        onClose={() => setShowAuthorModal(false)}
        authorName={book.author}
        book={authorData?.image || ""}
        authorBio={authorData?.bio || book.authorBio || "No biography available for this author."}
      />
    </div>
  );
}