/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import {
  BookOpen,
  ChevronRight,
  Star,
  Search,
  Image as ImageIcon,
  Headphones,
  FileText,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useGetUserQuery } from "./redux/api/apiSlice";
import {
  useGetMyReadingProgressQuery,
  useGetUserPurchasedBooksQuery,
} from "./redux/features/readingProgressApi/readingProgressApi";

interface Ebook {
  id: string;
  title: string;
  author: string;
  category: string;
  price: number;
  image: string;
  description: string;
  pages: number;
  rating: number;
  reviews: number;
  format: string[];
  purchased: boolean;
  purchaseDate: string;
  lastRead?: string;
  progress?: number;
  isBookmarked?: boolean;
  currency?: string;
  duration?: string;
  isFree?: boolean;
}

interface PurchasedBook {
  _id: string;
  name: string;
  author: string;
  category: string;
  price: number;
  currency: string;
  image: string;
  description: string;
  longDescription?: string;
  pages: number;
  rating: number;
  duration: string;
  format: string[];
  publishedDate: string;
  language: string;
  isbn: string;
  free: boolean;
  chapters: any[];
  chaptersCount: number;
  purchaseId: string;
  purchaseDate: string;
  transactionId: string;
  purchaseFormat: string;
  purchasePrice: number;
  readingProgress: any | null;
}

export default function UserLibraryPage() {
  const { data: apiResponse, isLoading } = useGetUserQuery();
  const { data: readingProgressData, isLoading: isLoadingProgress } =
    useGetMyReadingProgressQuery({});

  const {
    data: myPurchasedBooksData,
    isLoading: isLoadingPurchasedBooks,
  }: any = useGetUserPurchasedBooksQuery({});

  console.log(myPurchasedBooksData, "my purchased book data");

  const user = apiResponse?.user;
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [ebookToDelete, setEbookToDelete] = useState<string | null>(null);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  // Transform purchased books data
  const purchasedBooks: Ebook[] =
    myPurchasedBooksData?.purchasedBooks?.map((book: PurchasedBook) => ({
      id: book._id,
      title: book.name,
      author: book.author,
      category: book.category,
      price: book.price,
      image: book.image || "",
      description: book.description,
      pages: book.pages || 100,
      rating: book.rating || 0,
      reviews: 0,
      format: book.format || ["PDF", "EPUB"],
      purchased: true,
      purchaseDate: book.purchaseDate,
      lastRead: book.readingProgress?.lastReadAt,
      progress: book.readingProgress?.totalProgress || 0,
      isBookmarked: false,
      currency: book.currency,
      duration: book.duration,
      isFree: book.free || book.price === 0,
    })) || [];

  // Transform reading progress data
  const readingProgressBooks: Ebook[] =
    readingProgressData?.progress?.map((progressItem: any) => {
      const book = progressItem.bookId || progressItem.book;
      return {
        id: book._id,
        title: book.name,
        author: book.author,
        category: book.category,
        price: book.price,
        image: book.image?.url || "",
        description: book.description,
        pages: book.pages || 100,
        rating: book.rating || 0,
        reviews: 0,
        format: book.format || ["PDF", "EPUB"],
        purchased: true,
        purchaseDate: progressItem.createdAt,
        lastRead: progressItem.lastReadAt,
        progress: progressItem.totalProgress,
        isBookmarked: progressItem.bookmarks?.length > 0,
        currency: book.currency,
        duration: book.duration,
        isFree: book.free || book.price === 0,
      };
    }) || [];

  useEffect(() => {
    if (!isLoading && !user) {
      navigate("/login");
    }
  }, [user, isLoading, navigate]);

  // ---- Handler that navigates based on format ----
  const handleOpenBook = (ebook: Ebook, format: string) => {
    switch (format.toUpperCase()) {
      case "PDF":
        navigate(`/pdf-reader/${ebook.id}`);
        break;
      case "AUDIO":
        navigate(`/audiobook/${ebook.id}`);
        break;
      default:
        navigate(`/reader-page/${ebook.id}`);
        break;
    }
  };

  const handleReadEbook = (ebook: Ebook) => {
    navigate(`/reader-page/${ebook.id}`);
  };

  const confirmDelete = () => {
    if (ebookToDelete) {
      console.log("Deleting ebook:", ebookToDelete);
    }
    setShowDeleteConfirm(false);
    setEbookToDelete(null);
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return "bg-green-500";
    if (progress >= 50) return "bg-yellow-500";
    return "bg-blue-500";
  };

  const handleImageError = (ebookId: string) => {
    setImageErrors((prev) => ({
      ...prev,
      [ebookId]: true,
    }));
  };

  const filteredEbooks = purchasedBooks.filter(
    (ebook) =>
      ebook.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ebook.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ebook.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const recentlyRead = readingProgressBooks
    .filter((ebook) => ebook.lastRead && (ebook.progress || 0) > 0)
    .sort(
      (a, b) =>
        new Date(b.lastRead!).getTime() - new Date(a.lastRead!).getTime()
    )
    .slice(0, 8); // we can show more, but grid will limit columns

  const readingStats = {
    totalPages: purchasedBooks.reduce(
      (sum, ebook) => sum + (ebook.pages || 0),
      0
    ),
    completedBooks: purchasedBooks.filter((ebook) => ebook.progress === 100)
      .length,
    averageRating:
      purchasedBooks.length > 0
        ? (
          purchasedBooks.reduce(
            (sum, ebook) => sum + (ebook.rating || 0),
            0
          ) / purchasedBooks.length
        ).toFixed(1)
        : "0.0",
    favoriteBooks: user?.favoriteBooks?.length || 0,
    purchasedBooks: purchasedBooks.length,
    totalReadingTime: readingProgressData?.summary?.totalReadingTime || 0,
    totalBooksInProgress:
      readingProgressData?.summary?.totalBooksInProgress || 0,
    averageProgress: readingProgressData?.summary?.averageProgress || 0,
  };

  if (isLoading || isLoadingProgress || isLoadingPurchasedBooks) {
    return (
      <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading your library...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#1b2e39] text-white px-0 lg:px-6">
      <div className="flex flex-col">
        {/* Search Bar */}
        <div className="hidden lg:flex flex-1 max-w-2xl px-4 pt-4">
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Search your library..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-800/50 border border-gray-700 rounded-full text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
            />
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-1 py-8">
          {/* Welcome Header */}
          <div className="mb-8">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold">
                  Welcome back, {user.firstName}!
                </h1>
                <p className="text-gray-400 mt-2">
                  Access all your purchased ebooks, track reading progress, and
                  continue where you left off.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="px-3 py-1.5 bg-green-500/10 text-green-400 text-sm font-medium rounded-full border border-green-500/20">
                  {user.role === "user" ? "Premium Member" : "Admin"}
                </span>
                <span className="px-3 py-1.5 bg-blue-500/10 text-blue-400 text-sm font-medium rounded-full border border-blue-500/20">
                  {user.status}
                </span>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-8">
              <div className="bg-[#13242e] p-4 rounded-xl border border-gray-700">
                <div className="text-3xl font-bold text-yellow-400">
                  {filteredEbooks.length}
                </div>
                <div className="text-sm text-gray-400">Available Books</div>
              </div>
              <div className="bg-[#13242e] p-4 rounded-xl border border-gray-700">
                <div className="text-3xl font-bold text-yellow-400">
                  {readingStats.totalReadingTime}
                </div>
                <div className="text-sm text-gray-400">Reading Time</div>
              </div>
              <div className="bg-[#13242e] p-4 rounded-xl border border-gray-700">
                <div className="text-3xl font-bold text-yellow-400">
                  {readingStats.totalBooksInProgress}
                </div>
                <div className="text-sm text-gray-400">Books in Progress</div>
              </div>
              <div className="bg-[#13242e] p-4 rounded-xl border border-gray-700">
                <div className="text-3xl font-bold text-yellow-400">
                  {user.favoriteBooks?.length || 0}
                </div>
                <div className="text-sm text-gray-400">Favorites</div>
              </div>
            </div>
          </div>

          {/* Continue Reading Section - Responsive: 1 (default), 2 (md), 4 (min-[1200px]) */}
          {recentlyRead.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  Continue Reading
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 min-[1200px]:grid-cols-3 gap-4">
                {recentlyRead.map((ebook) => (
                  <div
                    key={ebook.id}
                    className="bg-[#13242e] rounded-xl p-4 border border-gray-700 hover:border-yellow-400/30 transition-all duration-300"
                  >
                    <div className="flex items-start gap-4">
                      <div className="relative w-16 h-20 flex-shrink-0">
                        <div className="w-full h-full rounded-lg overflow-hidden bg-gray-800/50">
                          {ebook.image && !imageErrors[ebook.id] ? (
                            <img
                              src={ebook.image}
                              alt={ebook.title}
                              className="w-full h-full object-cover"
                              onError={() => handleImageError(ebook.id)}
                              loading="lazy"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <ImageIcon className="w-8 h-8 text-yellow-500/50" />
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold truncate">
                          {ebook.title}
                        </h3>
                        <p className="text-sm text-gray-400 truncate">
                          {ebook.author}
                        </p>
                        <div className="mt-3">
                          <div className="flex justify-between text-xs text-gray-400 mb-1">
                            <span>Progress</span>
                            <span>
                              {typeof ebook.progress === "number"
                                ? Number.isInteger(ebook.progress)
                                  ? `${ebook.progress}%`
                                  : `${ebook.progress.toFixed(1)}%`
                                : "0%"}
                            </span>
                          </div>
                          <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${getProgressColor(
                                ebook.progress || 0
                              )}`}
                              style={{ width: `${ebook.progress}%` }}
                            />
                          </div>
                        </div>
                        <button
                          onClick={() => handleReadEbook(ebook)}
                          className="mt-4 w-full py-2 bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold rounded-full shadow-md transition-colors flex items-center justify-center gap-2"
                        >
                          <BookOpen className="w-4 h-4" />
                          Continue Reading
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* My Digital Library Section - Responsive: 1 (default), 2 (sm), 3 (md and below 1200), 4 (min-[1200px]), 5 (2xl) */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <h2 className="text-xl font-bold">
                My Digital Library ({filteredEbooks.length})
              </h2>
              <div className="flex items-center gap-2">
                <select className="px-3 py-1.5 bg-gray-800/50 border border-gray-700 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent">
                  <option>Sort by Recent</option>
                  <option>Sort by Title</option>
                  <option>Sort by Progress</option>
                </select>
              </div>
            </div>

            {filteredEbooks.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-24 h-24 mx-auto mb-6 bg-[#13242e] rounded-full flex items-center justify-center">
                  <BookOpen className="w-12 h-12 text-gray-500" />
                </div>
                <h3 className="text-xl font-bold text-gray-400 mb-2">
                  No ebooks found
                </h3>
                <p className="text-gray-500 mb-6">
                  Try a different search or browse the marketplace
                </p>
                <Link
                  to="/ebooks"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold rounded-full transition-colors"
                >
                  Browse Ebooks <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 min-[1200px]:grid-cols-4 2xl:grid-cols-5 gap-4 md:gap-6">
                {filteredEbooks.map((ebook) => {
                  // Determine which formats are available
                  const hasPdf = ebook.format.includes("PDF");
                  const hasAudio = ebook.format.includes("AUDIO");
                  const hasText = ebook.format.some(
                    (f) => f !== "PDF" && f !== "AUDIO"
                  ) || ebook.format.length === 0;

                  const buttons: any = [];

                  if (hasPdf)
                    buttons.push({
                      label: "Read PDF",
                      icon: <FileText className="w-4 h-4 mr-1" />,
                      format: "PDF",
                    });
                  if (hasAudio)
                    buttons.push({
                      label: "Listen",
                      icon: <Headphones className="w-4 h-4 mr-1" />,
                      format: "AUDIO",
                    });
                  if (hasText)
                    buttons.push({
                      label: "Read Text",
                      icon: <BookOpen className="w-4 h-4 mr-1" />,
                      format: "TEXT",
                    });

                  return (
                    <div
                      key={ebook.id}
                      className="group bg-[#13242e] rounded-2xl overflow-hidden border border-gray-700 hover:border-yellow-400/50 transition-all duration-500 h-full flex flex-col"
                    >
                      {/* Book Cover */}
                      <div className="relative w-full h-48 bg-gray-800/50 overflow-hidden">
                        {ebook.image && !imageErrors[ebook.id] ? (
                          <img
                            src={ebook.image}
                            alt={ebook.title}
                            className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                            onError={() => handleImageError(ebook.id)}
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center">
                            <ImageIcon className="w-12 h-12 text-yellow-500/50 mb-2" />
                            <span className="text-xs text-gray-400 text-center px-4">
                              {ebook.title.substring(0, 20)}...
                            </span>
                          </div>
                        )}

                        {/* Gradient overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

                        {/* Category Badge */}
                        <span className="absolute top-3 left-3 px-3 py-1 bg-black/50 backdrop-blur-sm text-white text-xs font-semibold rounded-full">
                          {ebook.category}
                        </span>

                        {/* Rating */}
                        <div className="absolute bottom-3 left-3 flex items-center gap-1 text-sm bg-black/50 backdrop-blur-sm px-2 py-1 rounded-full">
                          <Star className="w-3 h-3 text-yellow-400 fill-current" />
                          <span className="font-bold text-white text-xs">
                            {ebook.rating}
                          </span>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-4 space-y-3 flex-grow">
                        <div>
                          <h3 className="font-bold text-base text-white line-clamp-2 mb-1 group-hover:text-yellow-400 transition-colors duration-300">
                            {ebook.title}
                          </h3>
                          <p className="text-gray-400 text-sm truncate">
                            by {ebook.author}
                          </p>
                        </div>

                        {/* Action Buttons - stacked vertically */}
                        <div className="pt-3 flex flex-col gap-2">
                          {buttons.map((btn: any, idx: any) => (
                            <button
                              key={idx}
                              onClick={() => handleOpenBook(ebook, btn.format)}
                              className={`
                                w-full py-2 font-semibold rounded-full shadow-md transition-all duration-300 
                                flex items-center justify-center gap-2 text-sm
                                ${buttons.length === 1
                                  ? 'bg-yellow-500 hover:bg-yellow-600 text-gray-900'
                                  : 'bg-gray-700 hover:bg-gray-600 text-white'
                                }
                              `}
                            >
                              {btn.icon}
                              {btn.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Backdrop for sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setShowDeleteConfirm(false)}
          />
          <div className="relative bg-[#1b2e39] border border-gray-700 rounded-2xl p-6 max-w-md w-full shadow-xl">
            <h3 className="text-lg font-bold text-white mb-2">Remove Ebook?</h3>
            <p className="text-gray-400 mb-6">
              This will remove the ebook from your library. You can re-purchase
              it later if needed.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2.5 border border-gray-700 hover:border-gray-600 rounded-full transition-colors text-gray-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded-full transition-colors border border-red-500/20"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}