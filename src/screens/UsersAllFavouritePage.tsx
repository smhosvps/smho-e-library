/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Heart,
  BookOpen,
  Star,
  ShoppingCart,
  Filter,
  Grid,
  List,
  Search,
  X,
  ArrowLeft,
  Bookmark,
  Trash2,
  AlertCircle,

} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  useGetFavoritesQuery,
  useRemoveFavoriteMutation,
} from "@/redux/features/ebooksApi/ebookApi";
import { useCart } from "@/cart/CartContext";
import CartButton from "@/components/CartButton";
import CartSidebar from "@/components/CartSidebar";

interface FavoriteBook {
  _id: string;
  bookId: {
    _id: string;
    author: string;
    price: number;
    currency: string;
    description: string;
    pages: number;
    rating: number;
    format: string[];
    image?: {
      public_id: string;
      url: string;
    };
    name?: string;
    title?: string;
    categories?: string[];
    coverImage?: string;
    averageRating?: number;
  };
  addedAt: string;
}

interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
}

export default function UsersAllFavouritePage() {
  const navigate = useNavigate();
  const { addToCart, isInCart } = useCart();

  const [page, setPage] = useState(1);
  const [limit] = useState(12);

  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"recent" | "author" | "price">("recent");
  const [showCart, setShowCart] = useState(false);
  const [selectedBooks, setSelectedBooks] = useState<string[]>([]);

  const {
    data: favoritesResponse,
    isLoading,
    error,
    refetch,
  }: any = useGetFavoritesQuery({ page, limit });


  console.log(favoritesResponse, "favourite")

  const [removeFavorite] = useRemoveFavoriteMutation();

  const favorites: FavoriteBook[] = favoritesResponse?.favorites || [];
  const pagination: PaginationInfo = favoritesResponse?.pagination || {
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: limit,
  };

  const getBookTitle = (book: FavoriteBook["bookId"]) => {
    return book.title || book.name || book.author || "Untitled Book";
  };

  const getBookAuthor = (book: FavoriteBook["bookId"]) => {
    return book.description
      ? book.description.length > 50
        ? book.description.substring(0, 50) + "..."
        : book.description
      : "Unknown Author";
  };

  const getBookImage = (book: FavoriteBook["bookId"]) => {
    return (
      book.image?.url ||
      book.coverImage ||
      "https://via.placeholder.com/300x400?text=No+Image"
    );
  };

  const getBookRating = (book: FavoriteBook["bookId"]) => {
    return book.averageRating || book.rating || 0;
  };

  const getBookCategories = (book: FavoriteBook["bookId"]) => {
    return book.categories || book.format || ["Digital"];
  };

  const filteredFavorites = favorites
    .filter((fav) => {
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const bookTitle = getBookTitle(fav.bookId).toLowerCase();
        const bookDescription = fav.bookId.description?.toLowerCase() || "";
        return bookTitle.includes(term) || bookDescription.includes(term);
      }
      return true;
    })
    .filter((fav) => {
      if (selectedCategory === "all") return true;
      const categories = getBookCategories(fav.bookId);
      return categories.some(
        (cat) => cat.toLowerCase() === selectedCategory.toLowerCase()
      );
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "author":
          return getBookTitle(a.bookId).localeCompare(getBookTitle(b.bookId));
        case "price":
          return a.bookId.price - b.bookId.price;
        case "recent":
        default:
          return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
      }
    });

  const handleRemoveFavorite = async (bookId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    try {
      await removeFavorite(bookId).unwrap();
      toast.success("Book removed from favorites", {
        position: "top-right",
        autoClose: 3000,
        theme: "dark",
      });
      refetch();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to remove from favorites", {
        position: "top-right",
        autoClose: 3000,
        theme: "dark",
      });
    }
  };

  const handleBulkRemove = async () => {
    if (selectedBooks.length === 0) return;

    try {
      const promises = selectedBooks.map((bookId) =>
        removeFavorite(bookId).unwrap()
      );
      await Promise.all(promises);

      toast.success(`${selectedBooks.length} books removed from favorites`, {
        position: "top-right",
        autoClose: 3000,
        theme: "dark",
      });

      setSelectedBooks([]);
      refetch();
    } catch (error: any) {
      console.log(error);
      toast.error("Failed to remove selected books", {
        position: "top-right",
        autoClose: 3000,
        theme: "dark",
      });
    }
  };

  const handleAddToCart = (
    book: FavoriteBook["bookId"],
    e: React.MouseEvent
  ) => {
    e.stopPropagation();

    if (!isInCart(book._id)) {
      addToCart({
        id: book._id,
        title: getBookTitle(book),
        author: getBookAuthor(book),
        price: book.price,
        image: getBookImage(book),
      });
      toast.success("Added to cart", {
        position: "top-right",
        autoClose: 2000,
        theme: "dark",
      });
    }
  };

  const toggleSelectAll = () => {
    if (selectedBooks.length === filteredFavorites.length) {
      setSelectedBooks([]);
    } else {
      setSelectedBooks(filteredFavorites.map((fav) => fav.bookId._id));
    }
  };



  const handleClearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("all");
    setSortBy("recent");
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const allCategories = ["all"];
  favorites.forEach((fav) => {
    const categories = getBookCategories(fav.bookId);
    categories.forEach((cat) => {
      if (!allCategories.includes(cat)) {
        allCategories.push(cat);
      }
    });
  });


  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1b2e39] pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-8 w-64 mb-2 mt-8 bg-gray-700/50" />
          <Skeleton className="h-4 w-96 mb-8 bg-gray-700/50" />

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-1 space-y-4">
              <Skeleton className="h-12 w-full bg-gray-700/50" />
              <Skeleton className="h-32 w-full bg-gray-700/50" />
              <Skeleton className="h-32 w-full bg-gray-700/50" />
            </div>

            <div className="lg:col-span-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {Array.from({ length: 6 }).map((_, index) => (
                  <Skeleton key={index} className="h-80 w-full rounded-xl bg-gray-700/50" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#1b2e39] pt-20 pb-10">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="p-8 bg-[#13242e] border border-red-500/20 rounded-2xl mb-6">
            <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">
              Error Loading Favorites
            </h2>
            <p className="text-gray-300 mb-6">
              {error?.data?.message ||
                "Failed to load your favorite books. Please try again."}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                onClick={() => refetch()}
                variant="outline"
                className="border-red-400 text-red-400 rounded-full"
              >
                Retry
              </Button>
              <Button
                onClick={() => navigate("/ebooks")}
                className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 rounded-full"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Ebooks
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (favorites.length === 0 && !isLoading) {
    return (
      <div className="min-h-screen bg-[#1b2e39] text-white">
          <main className="flex-1 p-4 lg:p-6 xl:p-8">
            <div className="max-w-7xl mx-auto">
              <div className="text-center py-12 sm:py-16 md:py-20 lg:py-24">
                <div className="inline-flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-red-500/20 to-red-600/20 mb-6">
                  <Heart className="w-10 h-10 sm:w-12 sm:h-12 text-red-400" />
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">
                  Your Favorite Books
                </h1>
                <p className="text-gray-300 text-lg mb-8 max-w-2xl mx-auto px-4">
                  You haven't added any books to your favorites yet. Start
                  exploring our collection!
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
                  <Button
                    onClick={() => navigate("/all-books")}
                    className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold rounded-full px-6 py-3"
                  >
                    <BookOpen className="w-5 h-5 mr-2" />
                    Browse Ebooks
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 max-w-4xl mx-auto">
                  <div className="p-4 sm:p-6 bg-[#13242e] rounded-xl border border-gray-700">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-blue-500/10 flex items-center justify-center mb-4">
                      <Bookmark className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400" />
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-white mb-2">
                      Save Your Favorites
                    </h3>
                    <p className="text-gray-400 text-xs sm:text-sm">
                      Click the heart icon on any ebook to save it here for easy access later.
                    </p>
                  </div>
                  <div className="p-4 sm:p-6 bg-[#13242e] rounded-xl border border-gray-700">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-green-500/10 flex items-center justify-center mb-4">
                      <ShoppingCart className="w-5 h-5 sm:w-6 sm:h-6 text-green-400" />
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-white mb-2">
                      Quick Purchase
                    </h3>
                    <p className="text-gray-400 text-xs sm:text-sm">
                      Add books from your favorites directly to cart for a streamlined checkout.
                    </p>
                  </div>
                  <div className="p-4 sm:p-6 bg-[#13242e] rounded-xl border border-gray-700">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-purple-500/10 flex items-center justify-center mb-4">
                      <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-purple-400" />
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-white mb-2">
                      Read Anywhere
                    </h3>
                    <p className="text-gray-400 text-xs sm:text-sm">
                      Access your favorite books on any device. Download and read offline.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
  
    );
  }






  return (
    <div className="min-h-screen bg-[#1b2e39] text-gray-100">
      <div className="flex">
        <main className="flex-1 py-6">
          <div className="px-0 lg:px-8">
            {/* Header */}
            <div className="mb-6 sm:mb-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 sm:mb-6">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-yellow-400">
                        Favorite Books
                      </h1>
                    </div>
                  </div>
                  <p className="text-gray-400 text-sm">See your favourite Books</p>
                </div>
                <div className="flex flex-wrap gap-2 ml-10 sm:ml-0">
                  {selectedBooks.length > 0 && (
                    <Button
                      onClick={handleBulkRemove}
                      variant="destructive"
                      size="sm"
                      className="bg-red-500 hover:bg-red-600 text-white rounded-full text-xs sm:text-sm"
                    >
                      <Trash2 className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                      Remove Selected ({selectedBooks.length})
                    </Button>
                  )}
                  <Button
                    onClick={refetch}
                    variant="outline"
                    size="sm"
                    className="border-gray-700 text-gray-400 hover:text-white rounded-full text-xs sm:text-sm"
                  >
                    Refresh
                  </Button>
                </div>
              </div>
            </div>

            {/* Main Layout */}
            <div className="flex flex-col lg:flex-row gap-4 sm:gap-6">
              {/* Filters Sidebar */}
              <div className="lg:w-1/4 space-y-4 sm:space-y-6 hidden md:block">
                <div className="bg-[#13242e] rounded-xl p-4 border border-gray-700">
                  <h3 className="text-base sm:text-lg font-semibold text-white mb-3 flex items-center">
                    <Search className="w-4 h-4 mr-2" />
                    Search Favorites
                  </h3>
                  <div className="relative">
                    <Input
                      placeholder="Search by title, author..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="bg-gray-800/50 border-gray-700 rounded-full text-white pl-9 pr-8 h-9 sm:h-10 text-sm"
                    />
                    <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-gray-400" />
                    {searchTerm && (
                      <button
                        onClick={() => setSearchTerm("")}
                        className="absolute right-2.5 top-2.5"
                      >
                        <X className="w-4 h-4 text-gray-400 hover:text-white" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="bg-[#13242e] rounded-xl p-4 border border-gray-700">
                  <h3 className="text-base sm:text-lg font-semibold text-white mb-3">Sort By</h3>
                  <div className="space-y-2">
                    {[
                      { value: "recent", label: "Recently Added" },
                      { value: "author", label: "Title (A-Z)" },
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() => setSortBy(option.value as any)}
                        className={`w-full text-left px-3 py-2 rounded-full transition-colors text-sm ${
                          sortBy === option.value
                            ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                            : "text-gray-400 hover:text-white hover:bg-gray-800/50"
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-[#13242e] rounded-xl p-4 border border-gray-700">
                  <h3 className="text-base sm:text-lg font-semibold text-white mb-3">View Options</h3>
                  <div className="flex gap-2 mb-4">
                    <Button
                      onClick={() => setViewMode("grid")}
                      variant={viewMode === "grid" ? "default" : "outline"}
                      size="sm"
                      className={`flex-1 rounded-full text-xs sm:text-sm ${
                        viewMode === "grid"
                          ? "bg-yellow-500 hover:bg-yellow-600 text-gray-900"
                          : "border-gray-700 text-gray-400 hover:text-white"
                      }`}
                    >
                      <Grid className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                      Grid
                    </Button>
                    <Button
                      onClick={() => setViewMode("list")}
                      variant={viewMode === "list" ? "default" : "outline"}
                      size="sm"
                      className={`flex-1 rounded-full text-xs sm:text-sm ${
                        viewMode === "list"
                          ? "bg-yellow-500 hover:bg-yellow-600 text-gray-900"
                          : "border-gray-700 text-gray-400 hover:text-white"
                      }`}
                    >
                      <List className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                      List
                    </Button>
                  </div>
                  <div className="space-y-2">
                    <Button
                      onClick={toggleSelectAll}
                      variant="outline"
                      size="sm"
                      className="w-full rounded-full border-gray-700 text-gray-400 hover:text-white text-xs sm:text-sm"
                    >
                      {selectedBooks.length === filteredFavorites.length && filteredFavorites.length > 0
                        ? "Deselect All"
                        : "Select All"}
                    </Button>
                    <Button
                      onClick={handleClearFilters}
                      variant="ghost"
                      size="sm"
                      className="w-full text-gray-400 hover:text-white text-xs sm:text-sm rounded-full"
                    >
                      Clear All Filters
                    </Button>
                  </div>
                </div>
              </div>

              {/* Main Content Area */}
              <div className="lg:w-3/4">
                {/* Mobile Filter Controls */}
                <div className="md:hidden mb-4 space-y-3">
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
                      className="flex-1 rounded-full text-sm"
                    >
                      {viewMode === "grid" ? (
                        <>
                          <List className="w-4 h-4 mr-2" />
                          List View
                        </>
                      ) : (
                        <>
                          <Grid className="w-4 h-4 mr-2" />
                          Grid View
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const mobileFilterDialog = document.getElementById("mobile-filters");
                        if (mobileFilterDialog) (mobileFilterDialog as any).showModal();
                      }}
                      className="rounded-full"
                    >
                      <Filter className="w-4 h-4 mr-2" />
                      Filters
                    </Button>
                  </div>
                  <div className="bg-[#13242e] rounded-xl border border-gray-700 p-3">
                    <h2 className="font-semibold text-white text-sm">
                      {searchTerm ? `Search: "${searchTerm}"` : "All Favorite Books"}
                    </h2>
                    <p className="text-gray-400 text-xs mt-1">
                      Showing {filteredFavorites.length} of {favorites.length} books
                    </p>
                  </div>
                </div>

                {/* Desktop Results Header */}
                <div className="hidden md:flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 sm:mb-6 p-3 sm:p-4 bg-[#13242e] rounded-xl border border-gray-700">
                  <div>
                    <h2 className="font-semibold text-white text-base sm:text-lg">
                      {searchTerm ? `Search: "${searchTerm}"` : "All Favorite Books"}
                    </h2>
                    <p className="text-gray-400 text-xs sm:text-sm mt-1">
                      Showing {filteredFavorites.length} of {favorites.length} books
                      {selectedCategory !== "all" && ` in ${selectedCategory}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="text-gray-400 text-xs sm:text-sm">
                      Page {pagination.currentPage} of {pagination.totalPages}
                    </div>
                    <Button
                      onClick={() => navigate("/all-books")}
                      variant="outline"
                      size="sm"
                      className="border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/10 rounded-full text-xs sm:text-sm"
                    >
                      <BookOpen className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                      Browse More
                    </Button>
                  </div>
                </div>

                {/* Books Grid/List */}
                {filteredFavorites.length === 0 ? (
                  <div className="text-center py-8 sm:py-12">
                    <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gray-800/50 mb-4">
                      <Search className="w-8 h-8 sm:w-10 sm:h-10 text-gray-600" />
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold text-white mb-2">No favorites found</h3>
                    <p className="text-gray-400 mb-4 sm:mb-6 max-w-md mx-auto text-sm sm:text-base px-4">
                      {searchTerm
                        ? `No results for "${searchTerm}" in ${
                            selectedCategory === "all" ? "your favorites" : selectedCategory
                          }`
                        : `No favorites in ${
                            selectedCategory === "all" ? "any category" : `the ${selectedCategory} category`
                          }`}
                    </p>
                    <Button
                      onClick={handleClearFilters}
                      className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 rounded-full text-sm sm:text-base"
                    >
                      Clear Filters
                    </Button>
                  </div>
                ) : viewMode === "grid" ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
                    {filteredFavorites.map((fav) => {
                      const book = fav.bookId;
                      const inCart = isInCart(book._id);
                      const isSelected = selectedBooks.includes(book._id);
                      const bookTitle = getBookTitle(book);
                      const bookImage = getBookImage(book);
                      const bookRating = getBookRating(book);

                      return (
                        <Card
                          key={fav._id}
                          className={`bg-[#13242e] border-gray-700 overflow-hidden cursor-pointer transform transition-all duration-300 hover:-translate-y-1 hover:border-yellow-500/30 rounded-xl ${
                            isSelected ? "border-red-500/50 ring-1 ring-red-500/30" : ""
                          }`}
                          // onClick={() => navigate(`/book/${book?.name}`)} 
                        >
                          <div className="relative">
                            <div className="h-40 sm:h-48 bg-gray-800/50 flex items-center justify-center p-2 sm:p-4">
                              <img
                                src={bookImage}
                                alt={bookTitle}
                                className="h-full w-full object-contain rounded"
                              />
                            </div>
                            <div className="absolute top-2 right-2 z-10 flex gap-1 sm:gap-2">
                              <Button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRemoveFavorite(book._id, e);
                                }}
                                size="sm"
                                className="h-6 w-6 sm:h-8 sm:w-8 rounded-full bg-black/60 hover:bg-red-500/80 backdrop-blur-sm p-1"
                                title="Remove from favorites"
                              >
                                <Heart className="w-3 h-3 sm:w-4 sm:h-4 fill-current text-red-500" />
                              </Button>
                            </div>
                          </div>
                          <CardContent className="p-3 sm:p-4">
                            <h3 className="font-bold text-white text-sm sm:text-base line-clamp-1 mb-1">
                              {bookTitle}
                            </h3>
                            <p className="text-gray-400 text-xs sm:text-sm line-clamp-2 mb-2">
                              {book.description || "No description available"}
                            </p>
                            <div className="flex items-center gap-1 sm:gap-2 mb-2">
                              <div className="flex items-center gap-1">
                                <Star className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-400 fill-current" />
                                <span className="text-xs sm:text-sm text-white font-medium">
                                  {bookRating.toFixed(1)}
                                </span>
                              </div>
                              <span className="text-gray-500 text-xs">•</span>
                              <span className="text-gray-400 text-xs">
                                Added {formatDate(fav.addedAt)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex gap-1 sm:gap-2">
                                <Button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleAddToCart(book, e);
                                  }}
                                  size="sm"
                                  className={`text-xs sm:text-sm rounded-full ${
                                    inCart
                                      ? "bg-red-500 hover:bg-red-600 text-white"
                                      : "bg-yellow-500 hover:bg-yellow-600 text-gray-900"
                                  }`}
                                >
                                  <ShoppingCart className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                                  {inCart ? "In Cart" : "Add"}
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-3 sm:space-y-4">
                    {filteredFavorites.map((fav) => {
                      const book = fav.bookId;
                      const inCart = isInCart(book._id);
                      const isSelected = selectedBooks.includes(book._id);
                      const bookTitle = getBookTitle(book);
                      const bookImage = getBookImage(book);
                      const bookRating = getBookRating(book);

                      return (
                        <Card
                          key={fav._id}
                          className={`bg-[#13242e] border-gray-700 overflow-hidden cursor-pointer transition-all duration-300 hover:border-yellow-500/30 ${
                            isSelected ? "border-red-500/50 ring-1 ring-red-500/30" : ""
                          }`}
                          onClick={() => navigate(`/book/${book._id}`)}
                        >
                          <CardContent className="p-3 sm:p-4">
                            <div className="flex flex-col sm:flex-row gap-3">
                              <div className="flex items-start gap-3">
                                <div className="w-16 h-20 sm:w-24 sm:h-32 bg-gray-800/50 flex items-center justify-center rounded-lg">
                                  <img
                                    src={bookImage}
                                    alt={bookTitle}
                                    className="h-full w-full object-contain rounded"
                                  />
                                </div>
                              </div>
                              <div className="flex-1">
                                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-2">
                                  <div className="flex-1">
                                    <h3 className="font-bold text-white text-base sm:text-lg line-clamp-1">
                                      {bookTitle}
                                    </h3>
                                    <p className="text-gray-400 text-xs sm:text-sm line-clamp-2 mt-1">
                                      {book.description || "No description available"}
                                    </p>
                                  </div>
                                  <div className="flex gap-1 sm:gap-2">
                                    <Button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleAddToCart(book, e);
                                      }}
                                      size="sm"
                                      className={`text-xs sm:text-sm rounded-full ${
                                        inCart
                                          ? "bg-red-500 hover:bg-red-600 text-white"
                                          : "bg-yellow-500 hover:bg-yellow-600 text-gray-900"
                                      }`}
                                    >
                                      <ShoppingCart className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                                      {inCart ? "In Cart" : "Add to Cart"}
                                    </Button>
                                    <Button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleRemoveFavorite(book._id, e);
                                      }}
                                      variant="outline"
                                      size="sm"
                                      className="border-gray-700 text-gray-400 hover:text-red-400 hover:border-red-500/50 rounded-full text-xs sm:text-sm"
                                      title="Remove from favorites"
                                    >
                                      <Heart className="w-3 h-3 sm:w-4 sm:h-4 fill-current" />
                                    </Button>
                                  </div>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 sm:gap-4 mb-2">
                                  <div className="flex items-center gap-1">
                                    <Star className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-400 fill-current" />
                                    <span className="text-xs sm:text-sm text-white font-medium">
                                      {bookRating.toFixed(1)}
                                    </span>
                                  </div>
                                  <span className="text-gray-500 text-xs">
                                    {book.pages ? `${book.pages} pages` : "Digital"}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between">
                                  <div className="text-gray-500 text-xs">
                                    Added {formatDate(fav.addedAt)}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-1 sm:gap-2 mt-6 sm:mt-8">
                    <Button
                      onClick={() => handlePageChange(page - 1)}
                      disabled={page === 1}
                      variant="outline"
                      size="sm"
                      className="border-gray-700 text-gray-400 hover:text-white rounded-full text-xs sm:text-sm"
                    >
                      Previous
                    </Button>

                    {Array.from({ length: Math.min(3, pagination.totalPages) }, (_, i) => {
                      let pageNum;
                      if (pagination.totalPages <= 3) {
                        pageNum = i + 1;
                      } else if (page <= 2) {
                        pageNum = i + 1;
                      } else if (page >= pagination.totalPages - 1) {
                        pageNum = pagination.totalPages - 2 + i;
                      } else {
                        pageNum = page - 1 + i;
                      }
                      return (
                        <Button
                          key={pageNum}
                          onClick={() => handlePageChange(pageNum)}
                          variant={page === pageNum ? "default" : "outline"}
                          size="sm"
                          className={`rounded-full text-xs sm:text-sm ${
                            page === pageNum
                              ? "bg-yellow-500 hover:bg-yellow-600 text-gray-900"
                              : "border-gray-700 text-gray-400 hover:text-white"
                          }`}
                        >
                          {pageNum}
                        </Button>
                      );
                    })}

                    <Button
                      onClick={() => handlePageChange(page + 1)}
                      disabled={page === pagination.totalPages}
                      variant="outline"
                      size="sm"
                      className="border-gray-700 text-gray-400 hover:text-white rounded-full text-xs sm:text-sm"
                    >
                      Next
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Mobile Filters Dialog (shadcn styled) */}
      <dialog
        id="mobile-filters"
        className="fixed inset-0 z-50 w-full h-full bg-black/50 backdrop-blur-sm"
      >
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <div className="bg-[#13242e] rounded-2xl w-full max-w-md max-h-[80vh] overflow-y-auto border border-gray-700">
            <div className="p-4 border-b border-gray-700 flex justify-between items-center sticky top-0 bg-[#13242e]">
              <h3 className="text-lg font-semibold text-white">Filters</h3>
              <button
                onClick={() => {
                  const dialog = document.getElementById("mobile-filters");
                  if (dialog) (dialog as any).close();
                }}
                className="p-2 hover:bg-gray-800 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Search</label>
                <Input
                  placeholder="Search by title, author..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-gray-800/50 border-gray-700 text-white rounded-full"
                />
              </div>
              {allCategories.length > 1 && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Categories</label>
                  <div className="space-y-2">
                    {allCategories.slice(0, 6).map((category) => (
                      <button
                        key={category}
                        onClick={() => setSelectedCategory(category)}
                        className={`w-full text-left px-3 py-2 rounded-full transition-colors text-sm ${
                          selectedCategory === category
                            ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                            : "text-gray-400 hover:text-white hover:bg-gray-800/50"
                        }`}
                      >
                        {category === "all" ? "All Categories" : category}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Sort By</label>
                <div className="space-y-2">
                  {[
                    { value: "recent", label: "Recently Added" },
                    { value: "author", label: "Title (A-Z)" },
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setSortBy(option.value as any)}
                      className={`w-full text-left px-3 py-2 rounded-full transition-colors text-sm ${
                        sortBy === option.value
                          ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                          : "text-gray-400 hover:text-white hover:bg-gray-800/50"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="pt-4 border-t border-gray-700">
                <div className="flex gap-2">
                  <Button
                    onClick={() => {
                      const dialog = document.getElementById("mobile-filters");
                      if (dialog) (dialog as any).close();
                      handleClearFilters();
                    }}
                    variant="outline"
                    className="flex-1 rounded-full"
                  >
                    Clear All
                  </Button>
                  <Button
                    onClick={() => {
                      const dialog = document.getElementById("mobile-filters");
                      if (dialog) (dialog as any).close();
                    }}
                    className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-gray-900 rounded-full"
                  >
                    Apply
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </dialog>

      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30">
        <CartButton onClick={() => setShowCart(true)} />
      </div>

      <CartSidebar isOpen={showCart} onClose={() => setShowCart(false)} />
    </div>
  );
}