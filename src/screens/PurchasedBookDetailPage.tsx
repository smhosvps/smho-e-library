/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  FileText,
  Star,
  Bookmark,
  Share2,
  Download,
  Eye,
  Play,
  Calendar,
  Globe,
  Tag,
  User,
  Menu,
  Home,
  Search,
  Loader,
  MessageSquare,
  ThumbsUp,
  Edit,
  Trash2,
  Send,
  X,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useGetUserQuery } from "../redux/api/apiSlice";
import { useGetUserPurchasedBooksDetailsQuery } from "@/redux/features/readingProgressApi/readingProgressApi";
import {
  useAddReviewMutation,
  useDeleteReviewMutation,
  useEditReviewMutation,
  useGetBookReviewsQuery,
  useGetUserReviewQuery,
  useMarkReviewHelpfulMutation,
} from "@/redux/features/ebooksApi/ebookApi";

interface BookChapter {
  _id: string;
  title: string;
  description: string;
  content: string;
  duration: string;
  freePreview: boolean;
}

interface ReadingProgress {
  currentChapter: number;
  totalProgress: number;
  totalReadingTime: number;
  lastReadAt: string;
  readingStats?: {
    totalChapters: number;
    chaptersRead: number;
    readingPercentage: number;
    totalReadingTime: number;
    sessionsCount: number;
    estimatedRemainingTime: string;
  };
}

interface PurchasedBook {
  bookId: string;
  title: string;
  author: string;
  category: string;
  image: string | null;
  description: string;
  longDescription?: string;
  pages: number;
  rating: number;
  duration: string;
  format: string[];
  publishedDate: string;
  language: string;
  isbn: string;
  isFree: boolean;
  chapters: BookChapter[];
  chaptersCount: number;

  // Purchase info
  purchaseId: string;
  price: number;
  purchaseDate: string;
  transactionId: string;
  purchaseFormat: string;

  // Reading progress
  readingProgress?: ReadingProgress;
}

interface ReviewFormData {
  rating: number;
  comment: string;
  name: string;
}

export default function PurchasedBookDetailPage() {
  const { bookId }:any = useParams<{ bookId: string }>();
  const navigate = useNavigate();
  const { data: userData } = useGetUserQuery();
  const user = userData?.user;

  const { 
    data: booksData, 
    isLoading: isLoadingBooks,
    isFetching: isFetchingBooks 
  }:any = useGetUserPurchasedBooksDetailsQuery(bookId, {
    refetchOnMountOrArgChange: true,
  });

  // Review queries and mutations
  const { 
    data: reviewsData, 
    isLoading: isLoadingReviews,
    refetch: refetchReviews 
  } = useGetBookReviewsQuery(
    { bookId: bookId || "", page: 1, limit: 10, sort: "-date" },
    { skip: !bookId, refetchOnMountOrArgChange: true }
  );

  const { 
    data: userReviewData, 
    isLoading: isLoadingUserReview,
    refetch: refetchUserReview 
  } = useGetUserReviewQuery(bookId || "", { 
    skip: !bookId || !user,
    refetchOnMountOrArgChange: true 
  });

  const [addReview, { isLoading: isAddingReview }] = useAddReviewMutation();
  const [editReview, { isLoading: isEditingReview }] = useEditReviewMutation();
  const [deleteReview, { isLoading: isDeletingReview }] = useDeleteReviewMutation();
  const [markReviewHelpful] = useMarkReviewHelpfulMutation();

  const [selectedBook, setSelectedBook] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "chapters" | "details" | "reviews">("overview");
  const [selectedChapter, setSelectedChapter] = useState<number>(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [bookmarkedChapters, setBookmarkedChapters] = useState<Set<number>>(new Set());
  const [expandedChapters, setExpandedChapters] = useState<Set<number>>(new Set());
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  console.log(isMobile, setBookmarkedChapters )

  // Review state
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [reviewForm, setReviewForm] = useState<ReviewFormData>({
    rating: 5,
    comment: "",
    name: user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : "",
  });
  const [hoverRating, setHoverRating] = useState(0);
  const [formErrors, setFormErrors] = useState<{ name?: string; comment?: string }>({});

  // Handle responsive design
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 1024 && sidebarOpen) {
        setSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [sidebarOpen]);

  // Find the specific book when data loads
  useEffect(() => {
    if (booksData?.purchasedBooks && bookId) {
      const book = booksData.purchasedBooks.find(
        (b: PurchasedBook) => b.bookId === bookId
      );
      setSelectedBook(book || null);

      // Set initial chapter based on reading progress
      if (book?.readingProgress?.currentChapter) {
        setSelectedChapter(book.readingProgress.currentChapter);
      }
    }
  }, [booksData, bookId]);

  // Update review form when user review loads
  useEffect(() => {
    if (userReviewData?.review) {
      setReviewForm({
        rating: userReviewData.review.rating,
        comment: userReviewData.review.comment,
        name: userReviewData.review.name,
      });
      setIsEditing(true);
    }
  }, [userReviewData]);

  // Update name when user loads
  useEffect(() => {
    if (user && !userReviewData?.review) {
      setReviewForm(prev => ({
        ...prev,
        name: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
      }));
    }
  }, [user, userReviewData]);

  const handleStartReading = () => {
    navigate(`/reader-page/${bookId}?chapter=0`);
  };

  const handleContinueReading = () => {
    const chapter = selectedBook?.readingProgress?.currentChapter || 0;
    navigate(`/reader-page/${bookId}?chapter=${chapter}`);
  };

  const handleChapterSelect = (chapterIndex: number) => {
    navigate(`/reader-page/${bookId}?chapter=${chapterIndex}`);
  };

  const toggleChapterExpand = (chapterIndex: number) => {
    const newExpanded = new Set(expandedChapters);
    if (newExpanded.has(chapterIndex)) {
      newExpanded.delete(chapterIndex);
    } else {
      newExpanded.add(chapterIndex);
    }
    setExpandedChapters(newExpanded);
  };

  const handleDownload = (format: string) => {
    if (!selectedBook) return;
    // In a real app, this would trigger a download
    alert(`Downloading "${selectedBook.title}" in ${format} format...`);
  };

  const handleShare = () => {
    if (!selectedBook) return;
    const shareData = {
      title: selectedBook.title,
      text: `Check out "${selectedBook.title}" by ${selectedBook.author}`,
      url: window.location.href,
    };

    if (navigator.share) {
      navigator.share(shareData).catch(console.error);
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Link copied to clipboard!");
    }
  };

  // Validate review form
  const validateForm = () => {
    const errors: { name?: string; comment?: string } = {};
    
    if (!reviewForm.name.trim()) {
      errors.name = "Name is required";
    }
    
    if (!reviewForm.comment.trim()) {
      errors.comment = "Comment is required";
    } else if (reviewForm.comment.trim().length < 10) {
      errors.comment = "Comment must be at least 10 characters";
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Review handlers
  const handleReviewSubmit = async () => {
    if (!bookId || !validateForm()) {
      return;
    }

    try {
      const reviewData = {
        rating: reviewForm.rating,
        comment: reviewForm.comment.trim(),
        name: reviewForm.name.trim(),
      };

      if (isEditing && userReviewData?.review) {
        await editReview({
          bookId,
          reviewId: userReviewData.review._id,
          ...reviewData,
        }).unwrap();
      } else {
        await addReview({
          bookId,
          ...reviewData,
        }).unwrap();
      }

      // Reset form
      setReviewForm({
        rating: 5,
        comment: "",
        name: user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : "",
      });
      setShowReviewForm(false);
      setIsEditing(false);
      setFormErrors({});
      
      // Refetch reviews
      refetchUserReview();
      refetchReviews();
      
    } catch (error: any) {
      console.error("Failed to submit review:", error);
      alert(error?.data?.error || "Failed to submit review");
    }
  };

  const handleDeleteReview = async () => {
    if (!bookId || !userReviewData?.review) return;

    if (window.confirm("Are you sure you want to delete your review?")) {
      try {
        await deleteReview({
          bookId,
          reviewId: userReviewData.review._id,
        }).unwrap();

        setIsEditing(false);
        setReviewForm({
          rating: 5,
          comment: "",
          name: user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : "",
        });
        
        refetchReviews();
      } catch (error) {
        console.error("Failed to delete review:", error);
        alert("Failed to delete review");
      }
    }
  };

  const handleMarkHelpful = async (reviewId: string) => {
    if (!bookId) return;

    try {
      await markReviewHelpful({ bookId, reviewId }).unwrap();
      refetchReviews();
    } catch (error) {
      console.error("Failed to mark review as helpful:", error);
    }
  };

  const handleEditReview = () => {
    if (userReviewData?.review) {
      setReviewForm({
        rating: userReviewData.review.rating,
        comment: userReviewData.review.comment,
        name: userReviewData.review.name,
      });
      setShowReviewForm(true);
      setIsEditing(true);
      setFormErrors({});
      
      // Scroll to review form
      setTimeout(() => {
        document.getElementById('review-form')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatDuration = (duration: string) => {
    return duration
      .replace(" hours", "h")
      .replace(" hour", "h")
      .replace(" min", "m");
  };

  const getReadingProgress = () => {
    if (!selectedBook?.readingProgress) return 0;
    return selectedBook.readingProgress.totalProgress || 0;
  };

  const getChaptersRead = () => {
    if (!selectedBook?.readingProgress?.readingStats) return 0;
    return selectedBook.readingProgress.readingStats.chaptersRead || 0;
  };

  const getEstimatedRemainingTime = () => {
    if (!selectedBook?.readingProgress?.readingStats) return "Unknown";
    return (
      selectedBook.readingProgress.readingStats.estimatedRemainingTime ||
      "Unknown"
    );
  };

  const handleLoadMoreReviews = () => {
    // In a real app, implement pagination here
    console.log("Load more reviews");
  };

  // Loading states
  const isLoading = isLoadingBooks || isFetchingBooks;
  const isReviewLoading = isLoadingUserReview;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4">
            <Loader className="w-16 h-16 text-yellow-500 animate-spin" />
          </div>
          <p className="text-gray-400">Loading book details...</p>
        </div>
      </div>
    );
  }

  if (!selectedBook) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-6 bg-white/5 rounded-full flex items-center justify-center">
            <BookOpen className="w-12 h-12 text-gray-500" />
          </div>
          <h3 className="text-xl font-bold text-gray-400 mb-2">
            Book Not Found
          </h3>
          <p className="text-gray-500 mb-6">
            This book is not in your purchased collection or doesn't exist.
          </p>
          <button
            onClick={() => navigate("/dashboard")}
            className="inline-flex items-center gap-2 px-6 py-3 bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-semibold rounded-[6px] shadow-md transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Library
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white">
      {/* Top Navigation */}
      <nav className="sticky top-0 z-50 bg-gray-900/95 backdrop-blur-xl border-b border-gray-700/50">
        <div className="px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2 sm:gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 rounded-lg hover:bg-white/10 lg:hidden"
                aria-label="Toggle menu"
              >
                <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
              <Link to="/" className="flex items-center gap-2 sm:gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-yellow-500 to-yellow-600 flex items-center justify-center">
                  <Home className="w-4 h-4 text-gray-900" />
                </div>
                <span className="text-lg sm:text-xl font-bold hidden sm:inline">
                  GreatVictor
                </span>
              </Link>
              <button
                onClick={() => navigate("/dashboard")}
                className="hidden sm:flex items-center gap-2 px-3 py-1.5 hover:bg-white/10 rounded-[6px] shadow-md transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden md:inline">Back to Library</span>
              </button>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={() => setActiveTab("reviews")}
                className="p-2 hover:bg-white/10 rounded-[20px] shadow-md relative"
              >
                <MessageSquare className="w-5 h-5" />
                {reviewsData?.totalReviews ? (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-yellow-500 text-black text-xs rounded-full flex items-center justify-center">
                    {reviewsData.totalReviews > 9 ? '9+' : reviewsData.totalReviews}
                  </span>
                ) : null}
              </button>
              <button className="p-2 hover:bg-white/10 rounded-[20px] shadow-md">
                <Search className="w-5 h-5" />
              </button>
              <button
                onClick={handleShare}
                className="p-2 hover:bg-white/10 rounded-[20px] shadow-md"
              >
                <Share2 className="w-5 h-5" />
              </button>
              <button
                onClick={() => handleDownload("PDF")}
                className="hidden sm:flex items-center gap-2 px-3 py-1.5 hover:bg-white/10 rounded-[20px] shadow-md transition-colors"
              >
                <Download className="w-4 h-4" />
                <span className="hidden md:inline">Download</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex flex-col lg:flex-row">
        {/* Sidebar - Mobile overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar - Reading Controls */}
        <aside
          className={`
            fixed lg:sticky lg:top-16 inset-y-0 left-0 z-40 w-full lg:w-80 bg-gray-900/95 backdrop-blur-xl border-r border-gray-700/50
            transform transition-transform duration-300 ease-in-out
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
            h-[calc(100vh-4rem)] overflow-y-auto
          `}
        >
          <div className="p-4 lg:p-6">
            {/* Book Cover */}
            <div className="mb-6 mt-[80px] md:mt-0">
              <div className="relative">
                {selectedBook.image ? (
                  <img
                    src={selectedBook.image}
                    alt={selectedBook.title}
                    className="w-full h-48 lg:h-56 object-cover rounded-xl shadow-2xl"
                  />
                ) : (
                  <div className="w-full h-48 lg:h-56 bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 rounded-xl flex items-center justify-center">
                    <BookOpen className="w-16 h-16 text-yellow-500/50" />
                  </div>
                )}
                <div className="absolute -inset-1 bg-yellow-500/20 rounded-xl blur-xl -z-10"></div>
              </div>

              {/* Quick Actions */}
              <div className="mt-4 grid grid-cols- gap-2">
                <button
                  onClick={handleStartReading}
                  className="py-3 bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-semibold rounded-[6px] shadow-md transition-colors flex items-center justify-center gap-2 text-sm sm:text-base"
                >
                  <BookOpen className="w-4 h-4" />
                  Start Reading
                </button>
                {getReadingProgress() > 0 && (
                  <button
                    onClick={handleContinueReading}
                    className="py-3 bg-white/10 hover:bg-white/20 border border-gray-700/50 rounded-[6px] shadow-md font-semibold transition-colors flex items-center justify-center gap-2 text-sm sm:text-base"
                  >
                    <Play className="w-4 h-4" />
                    Continue
                  </button>
                )}
              </div>
            </div>

            {/* Reading Progress */}
            {selectedBook.readingProgress && (
              <div className="mb-6 p-4 bg-white/5 rounded-xl border border-gray-700/50">
                <h3 className="font-bold mb-3 flex items-center gap-2 text-sm sm:text-base">
                  <Clock className="w-4 h-4 text-yellow-400" />
                  Reading Progress
                </h3>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs sm:text-sm text-gray-400 mb-1">
                      <span>Overall Progress</span>
                      <span>{getReadingProgress()}%</span>
                    </div>
                    <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-yellow-500 transition-all duration-500"
                        style={{ width: `${getReadingProgress()}%` }}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs sm:text-sm">
                    <div>
                      <div className="text-gray-400">Chapters Read</div>
                      <div className="font-bold">
                        {getChaptersRead()} / {selectedBook.chaptersCount}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-400">Time Spent</div>
                      <div className="font-bold">
                        {Math.round(
                          (selectedBook.readingProgress.totalReadingTime || 0) / 60
                        )}{" "}
                        min
                      </div>
                    </div>
                  </div>
                  <div className="text-xs sm:text-sm">
                    <div className="text-gray-400">Estimated Remaining</div>
                    <div className="font-bold">{getEstimatedRemainingTime()}</div>
                  </div>
                  <div className="text-xs text-gray-500">
                    Last read:{" "}
                    {formatDate(selectedBook.readingProgress.lastReadAt)}
                  </div>
                </div>
              </div>
            )}

            {/* Chapters List */}
            <div>
              <h3 className="font-bold mb-3 flex items-center gap-2 text-sm sm:text-base">
                <FileText className="w-4 h-4 text-yellow-400" />
                Chapters ({selectedBook.chaptersCount})
              </h3>
              <div className="space-y-2 max-h-80 sm:max-h-96 overflow-y-auto">
                {selectedBook.chapters.map((chapter:any, index:number) => (
                  <div
                    key={chapter._id}
                    className={`rounded-[6px] shadow-md transition-colors ${
                      selectedChapter === index
                        ? "bg-yellow-500/20"
                        : "bg-white/5"
                    }`}
                  >
                    <button
                      onClick={() => handleChapterSelect(index)}
                      className="w-full text-left p-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {bookmarkedChapters.has(index) && (
                            <Bookmark className="w-3 h-3 text-yellow-400 fill-current" />
                          )}
                          <span className="text-sm font-medium">
                            {index + 1}. {chapter.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {chapter.freePreview && (
                            <span className="px-1.5 py-0.5 text-xs bg-green-500/10 text-green-400 rounded hidden sm:inline">
                              Preview
                            </span>
                          )}
                          <span className="text-xs text-gray-400">
                            {formatDuration(chapter.duration)}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleChapterExpand(index);
                            }}
                            className="ml-1"
                          >
                            {expandedChapters.has(index) ? (
                              <ChevronUp className="w-4 h-4 text-gray-500" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-gray-500" />
                            )}
                          </button>
                        </div>
                      </div>
                      {expandedChapters.has(index) && chapter.description && (
                        <p className="text-xs text-gray-400 mt-2">
                          {chapter.description}
                        </p>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Mobile Close Button */}
            <button
              onClick={() => setSidebarOpen(false)}
              className="mt-6 lg:hidden w-full py-3 border-t border-gray-700/50 hover:bg-white/10 rounded-lg flex items-center justify-center gap-2"
            >
              Close Menu
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {/* Book Header */}
          <div className="mb-6 sm:mb-8">
            <div className="flex flex-col lg:flex-row lg:items-start gap-4 sm:gap-6">
              {/* Book Info */}
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="px-2 py-1 bg-yellow-500/10 text-yellow-400 text-xs font-semibold rounded-full">
                    {selectedBook.category}
                  </span>
                  {selectedBook.isFree && (
                    <span className="px-2 py-1 bg-green-500/10 text-green-400 text-xs font-semibold rounded-full">
                      Free
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">
                  {selectedBook.title}
                </h1>

                <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
                  <div className="flex items-center gap-1 sm:gap-2">
                    <User className="w-4 h-4 text-gray-400" />
                    <span className="text-sm sm:text-base text-gray-300">{selectedBook.author}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="font-bold">{selectedBook.rating.toFixed(1)}</span>
                    <span className="text-gray-400 text-sm">
                      ({reviewsData?.totalReviews || 0} reviews)
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 sm:gap-4 mb-4 sm:mb-6">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-gray-400" />
                    <span className="text-sm sm:text-base text-gray-300">
                      {selectedBook.pages} pages
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span className="text-sm sm:text-base text-gray-300">
                      {selectedBook.duration}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-gray-400" />
                    <span className="text-sm sm:text-base text-gray-300">
                      {selectedBook.language}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-sm sm:text-base text-gray-300">
                      {formatDate(selectedBook.publishedDate)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Purchase Info - Hide on mobile, show on desktop */}
              <div className="hidden lg:block lg:w-80">
                <div className="bg-white/5 rounded-xl border border-gray-700/50 p-4">
                  <h3 className="font-bold mb-3 flex items-center gap-2">
                    <Tag className="w-4 h-4 text-yellow-400" />
                    Purchase Information
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <div className="text-sm text-gray-400">Purchase Date</div>
                      <div className="font-bold">
                        {formatDate(selectedBook.purchaseDate)}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-400">Price Paid</div>
                      <div className="font-bold">
                        {selectedBook.price > 0
                          ? `${selectedBook.price} ${selectedBook.currency}`
                          : "Free"}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-400">
                        Transaction ID
                      </div>
                      <div className="font-mono text-xs text-gray-300 truncate">
                        {selectedBook.transactionId}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-400">Format</div>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {selectedBook.format.map((format:any, idx:number) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-white/10 text-xs rounded"
                          >
                            {format}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Purchase Info - Mobile Accordion */}
          <div className="lg:hidden mb-6">
            <details className="bg-white/5 rounded-xl border border-gray-700/50 overflow-hidden">
              <summary className="p-4 font-bold flex items-center justify-between cursor-pointer list-none">
                <span className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-yellow-400" />
                  Purchase Information
                </span>
                <ChevronDown className="w-4 h-4 transform transition-transform duration-200" />
              </summary>
              <div className="p-4 pt-0 space-y-3">
                <div>
                  <div className="text-sm text-gray-400">Purchase Date</div>
                  <div className="font-bold">
                    {formatDate(selectedBook.purchaseDate)}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-400">Price Paid</div>
                  <div className="font-bold">
                    {selectedBook.price > 0
                      ? `${selectedBook.price} ${selectedBook.currency}`
                      : "Free"}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-400">Transaction ID</div>
                  <div className="font-mono text-xs text-gray-300 truncate">
                    {selectedBook.transactionId}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-400">Format</div>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedBook.format.map((format:any, idx:number) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-white/10 text-xs rounded"
                      >
                        {format}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </details>
          </div>

          {/* Tab Navigation */}
          <div className="mb-4 sm:mb-6">
            <div className="flex overflow-x-auto border-b border-gray-700/50 scrollbar-hide">
              {[
                { id: "overview", label: "Overview", icon: Eye },
                { id: "chapters", label: "Chapters", icon: FileText },
                {
                  id: "reviews",
                  label: `Reviews${reviewsData?.totalReviews ? ` (${reviewsData.totalReviews})` : ''}`,
                  icon: MessageSquare,
                },
                { id: "details", label: "Details", icon: Tag },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-shrink-0 flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-3 font-medium transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? "text-yellow-400 border-b-2 border-yellow-400"
                      : "text-gray-400 hover:text-gray-300"
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  <span className="text-sm sm:text-base">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="mb-8">
            {/* Overview Tab */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold mb-3">Description</h2>
                  <div className="prose prose-invert max-w-none">
                    <p className="text-gray-300 leading-relaxed">
                      {selectedBook.description}
                    </p>
                    {selectedBook.longDescription && (
                      <p className="text-gray-300 leading-relaxed mt-4">
                        {selectedBook.longDescription}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <h2 className="text-xl font-bold mb-3">What You'll Get</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div className="flex items-start gap-3 p-3 bg-white/5 rounded-[6px] shadow-md">
                      <FileText className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="font-bold">Full Content</div>
                        <div className="text-sm text-gray-400">
                          Complete {selectedBook.chaptersCount} chapters
                        </div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 bg-white/5 rounded-[6px] shadow-md">
                      <Download className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="font-bold">Multiple Formats</div>
                        <div className="text-sm text-gray-400">
                          Available in {selectedBook.format.join(", ")}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 bg-white/5 rounded-[6px] shadow-md">
                      <Clock className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="font-bold">Reading Progress</div>
                        <div className="text-sm text-gray-400">
                          Track your progress automatically
                        </div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 bg-white/5 rounded-[6px] shadow-md">
                      <Bookmark className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="font-bold">Bookmarks</div>
                        <div className="text-sm text-gray-400">
                          Save your favorite passages
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Chapters Tab */}
            {activeTab === "chapters" && (
              <div className="space-y-4">
                {selectedBook.chapters.map((chapter:any, index:number) => (
                  <div
                    key={chapter._id}
                    className={`p-3 sm:p-4 rounded-xl border transition-all ${
                      selectedChapter === index
                        ? "border-yellow-400/50 bg-yellow-500/10"
                        : "border-gray-700/50 bg-white/5"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
                      <div className="flex-1">
                        <div className="flex items-start gap-3 mb-2">
                          <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center font-bold flex-shrink-0">
                            {index + 1}
                          </span>
                          <div>
                            <h3 className="font-bold text-lg">{chapter.title}</h3>
                            <p className="text-gray-400 text-sm">{chapter.description}</p>
                          </div>
                        </div>

                        {chapter.freePreview && (
                          <div className="mt-2">
                            <div className="flex items-center gap-2 text-sm">
                              <Eye className="w-4 h-4 text-green-400" />
                              <span className="text-green-400">Free Preview Available</span>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-2">
                        <span className="text-sm text-gray-400">
                          {formatDuration(chapter.duration)}
                        </span>
                        <button
                          onClick={() => handleChapterSelect(index)}
                          className="px-3 py-1.5 bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-semibold rounded-[6px] shadow-md transition-colors text-sm whitespace-nowrap"
                        >
                          Read Chapter
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Reviews Tab */}
            {activeTab === "reviews" && (
              <div className="space-y-6" id="review-form">
                {/* Add/Edit Review Form */}
                {user && (
                  <div className="bg-white/5 rounded-xl border border-gray-700/50 p-4 sm:p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg sm:text-xl font-bold">
                        {isEditing ? "Edit Your Review" : "Write a Review"}
                      </h3>
                      {showReviewForm && (
                        <button
                          onClick={() => {
                            setShowReviewForm(false);
                            setIsEditing(false);
                            setReviewForm({
                              rating: 5,
                              comment: "",
                              name: user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : "",
                            });
                            setFormErrors({});
                          }}
                          className="p-1 sm:p-2 hover:bg-white/10 rounded-lg"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      )}
                    </div>

                    {!showReviewForm ? (
                      <div className="text-center p-4 sm:p-6">
                        {isReviewLoading ? (
                          <div className="py-4">
                            <Loader className="w-6 h-6 animate-spin mx-auto text-yellow-500" />
                          </div>
                        ) : userReviewData?.review ? (
                          <div className="space-y-4">
                            <div className="flex items-center justify-center gap-2">
                              <div className="flex">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`w-5 h-5 ${
                                      i < userReviewData.review.rating
                                        ? "text-yellow-400 fill-current"
                                        : "text-gray-500"
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="font-bold">
                                {userReviewData.review.rating}/5
                              </span>
                            </div>
                            <p className="text-gray-300">
                              {userReviewData.review.comment}
                            </p>
                            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                              <button
                                onClick={handleEditReview}
                                className="w-full sm:w-auto px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-semibold rounded-[6px] shadow-md transition-colors flex items-center justify-center gap-2"
                              >
                                <Edit className="w-4 h-4" />
                                Edit Review
                              </button>
                              <button
                                onClick={handleDeleteReview}
                                disabled={isDeletingReview}
                                className="w-full sm:w-auto px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-semibold rounded-[6px] shadow-md transition-colors flex items-center justify-center gap-2"
                              >
                                {isDeletingReview ? (
                                  <Loader className="w-4 h-4 animate-spin" />
                                ) : (
                                  <Trash2 className="w-4 h-4" />
                                )}
                                Delete
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => setShowReviewForm(true)}
                            className="w-full sm:w-auto px-6 py-3 bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-semibold rounded-[6px] shadow-md transition-colors flex items-center justify-center gap-2"
                          >
                            <MessageSquare className="w-4 h-4" />
                            Write a Review
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {/* Rating Stars */}
                        <div>
                          <label className="block text-gray-300 mb-2">Rating *</label>
                          <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() =>
                                  setReviewForm({ ...reviewForm, rating: star })
                                }
                                onMouseEnter={() => setHoverRating(star)}
                                onMouseLeave={() => setHoverRating(0)}
                                className="p-1"
                              >
                                <Star
                                  className={`w-8 h-8 transition-colors ${
                                    star <= (hoverRating || reviewForm.rating)
                                      ? "text-yellow-400 fill-current"
                                      : "text-gray-500"
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="font-bold">{reviewForm.rating}/5</span>
                            <span className="text-sm text-gray-400">(Required)</span>
                          </div>
                        </div>

                        {/* Name Input */}
                        <div>
                          <label className="block text-gray-300 mb-2">Name *</label>
                          <input
                            type="text"
                            value={reviewForm.name}
                            onChange={(e) =>
                              setReviewForm({
                                ...reviewForm,
                                name: e.target.value,
                              })
                            }
                            placeholder="Your name"
                            className={`w-full bg-gray-900 border ${
                              formErrors.name ? 'border-red-500' : 'border-gray-700'
                            } rounded-lg p-3 text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500`}
                          />
                          {formErrors.name && (
                            <p className="text-red-500 text-sm mt-1">{formErrors.name}</p>
                          )}
                        </div>

                        {/* Comment Textarea */}
                        <div>
                          <label className="block text-gray-300 mb-2">Comment *</label>
                          <textarea
                            value={reviewForm.comment}
                            onChange={(e) =>
                              setReviewForm({
                                ...reviewForm,
                                comment: e.target.value,
                              })
                            }
                            placeholder="Share your thoughts about this book..."
                            className={`w-full h-32 bg-gray-900 border ${
                              formErrors.comment ? 'border-red-500' : 'border-gray-700'
                            } rounded-lg p-3 text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500`}
                            maxLength={500}
                          />
                          <div className="flex justify-between mt-1">
                            <div>
                              {formErrors.comment && (
                                <p className="text-red-500 text-sm">{formErrors.comment}</p>
                              )}
                            </div>
                            <div className="text-sm text-gray-500">
                              {reviewForm.comment.length}/500
                            </div>
                          </div>
                        </div>

                        {/* Submit Button */}
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                          <span className="text-sm text-gray-400 text-center sm:text-left">
                            Only one review per book is allowed
                          </span>
                          <button
                            onClick={handleReviewSubmit}
                            disabled={isAddingReview || isEditingReview}
                            className="w-full sm:w-auto px-6 py-2 bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 disabled:cursor-not-allowed text-gray-900 font-semibold rounded-[6px] shadow-md transition-colors flex items-center justify-center gap-2"
                          >
                            {isAddingReview || isEditingReview ? (
                              <>
                                <Loader className="w-4 h-4 animate-spin" />
                                {isEditing ? "Updating..." : "Submitting..."}
                              </>
                            ) : (
                              <>
                                <Send className="w-4 h-4" />
                                {isEditing ? "Update Review" : "Submit Review"}
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* All Reviews List */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg sm:text-xl font-bold">
                      All Reviews ({reviewsData?.totalReviews || 0})
                    </h3>
                    {reviewsData?.totalReviews && reviewsData.totalReviews > 0 && (
                      <select 
                        className="bg-gray-900 border border-gray-700 rounded-[6px] shadow-md px-3 py-1 text-sm"
                        onChange={(e) => {
                          // Implement sorting
                          console.log('Sort by:', e.target.value);
                        }}
                      >
                        <option value="-date">Newest First</option>
                        <option value="date">Oldest First</option>
                        <option value="-rating">Highest Rated</option>
                        <option value="rating">Lowest Rated</option>
                        <option value="-helpful">Most Helpful</option>
                      </select>
                    )}
                  </div>

                  {isLoadingReviews ? (
                    <div className="text-center py-8">
                      <Loader className="w-8 h-8 animate-spin mx-auto text-yellow-500 mb-4" />
                      <p className="text-gray-400">Loading reviews...</p>
                    </div>
                  ) : reviewsData?.reviews && reviewsData.reviews.length > 0 ? (
                    <div className="space-y-4">
                      {reviewsData.reviews.map((review: any) => (
                        <div
                          key={review._id}
                          className="bg-white/5 rounded-xl border border-gray-700/50 p-4 sm:p-6"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center flex-shrink-0">
                                  <User className="w-4 h-4 text-yellow-400" />
                                </div>
                                <div className="min-w-0">
                                  <div className="font-bold truncate">{review.name}</div>
                                  <div className="text-sm text-gray-400">
                                    {formatDate(review.date)}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 mt-2">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`w-4 h-4 ${
                                      i < review.rating
                                        ? "text-yellow-400 fill-current"
                                        : "text-gray-500"
                                    }`}
                                  />
                                ))}
                                <span className="ml-2 font-bold">
                                  {review.rating}/5
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center justify-between sm:justify-end gap-2">
                              <button
                                onClick={() => handleMarkHelpful(review._id)}
                                className="flex items-center gap-1 p-2 hover:bg-white/10 rounded-lg transition-colors"
                              >
                                <ThumbsUp className="w-4 h-4" />
                                <span className="text-sm">{review.helpful}</span>
                              </button>
                              {review.user === user?._id && (
                                <button
                                  onClick={handleEditReview}
                                  className="p-2 hover:bg-white/10 rounded-lg"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </div>

                          <p className="text-gray-300 leading-relaxed break-words">
                            {review.comment}
                          </p>
                        </div>
                      ))}

                      {/* Load More Button */}
                      {reviewsData.totalPages > 1 && (
                        <div className="text-center mt-6">
                          <button
                            onClick={handleLoadMoreReviews}
                            className="px-6 py-2 bg-white/5 hover:bg-white/10 border border-gray-700/50 rounded-lg font-semibold transition-colors"
                          >
                            Load More Reviews
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-8 sm:py-12 bg-white/5 rounded-xl border border-gray-700/50">
                      <MessageSquare className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                      <h4 className="text-lg font-bold text-gray-400 mb-2">
                        No Reviews Yet
                      </h4>
                      <p className="text-gray-500 mb-4">
                        Be the first to share your thoughts about this book!
                      </p>
                      {user && !userReviewData?.review && (
                        <button
                          onClick={() => setShowReviewForm(true)}
                          className="px-6 py-2 bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-semibold rounded-lg transition-colors"
                        >
                          Write First Review
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Details Tab */}
            {activeTab === "details" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-6">
                  <div>
                    <h3 className="font-bold mb-3">Book Information</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between py-2 border-b border-gray-700/50">
                        <span className="text-gray-400">ISBN</span>
                        <span className="font-mono text-sm">{selectedBook.isbn}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-gray-700/50">
                        <span className="text-gray-400">Category</span>
                        <span>{selectedBook.category}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-gray-700/50">
                        <span className="text-gray-400">Language</span>
                        <span>{selectedBook.language}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-gray-700/50">
                        <span className="text-gray-400">Pages</span>
                        <span>{selectedBook.pages}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-gray-700/50">
                        <span className="text-gray-400">Duration</span>
                        <span>{selectedBook.duration}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-gray-700/50">
                        <span className="text-gray-400">Published</span>
                        <span>{formatDate(selectedBook.publishedDate)}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold mb-3">Technical Details</h3>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-400">Formats:</span>
                        <div className="flex flex-wrap gap-1">
                          {selectedBook.format.map((format:any, idx:number) => (
                            <span
                              key={idx}
                              className="px-2 py-1 bg-white/10 text-sm rounded"
                            >
                              {format}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-400">File Size:</span>
                        <span>
                          Approx. {Math.round(selectedBook.pages * 2.5)} KB
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-bold mb-3">Your Reading Activity</h3>
                  {selectedBook.readingProgress ? (
                    <div className="space-y-4">
                      <div className="p-4 bg-white/5 rounded-lg">
                        <div className="text-sm text-gray-400 mb-1">
                          Current Chapter
                        </div>
                        <div className="font-bold text-lg truncate">
                          {
                            selectedBook.chapters[
                              selectedBook.readingProgress.currentChapter
                            ]?.title
                          }
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 bg-white/5 rounded-lg">
                          <div className="text-sm text-gray-400">
                            Time Spent
                          </div>
                          <div className="font-bold">
                            {Math.round(
                              selectedBook.readingProgress.totalReadingTime / 60
                            )}{" "}
                            min
                          </div>
                        </div>
                        <div className="p-3 bg-white/5 rounded-lg">
                          <div className="text-sm text-gray-400">Sessions</div>
                          <div className="font-bold">
                            {selectedBook.readingProgress.readingStats
                              ?.sessionsCount || 0}
                          </div>
                        </div>
                      </div>

                      <div className="p-3 bg-white/5 rounded-lg">
                        <div className="text-sm text-gray-400">Last Read</div>
                        <div className="font-bold">
                          {formatDate(selectedBook.readingProgress.lastReadAt)}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-6 sm:p-8 text-center bg-white/5 rounded-xl">
                      <Clock className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                      <p className="text-gray-400 mb-4">
                        You haven't started reading this book yet.
                      </p>
                      <button
                        onClick={handleStartReading}
                        className="px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-semibold rounded-[6px] shadow-md transition-colors"
                      >
                        Start Reading Now
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}