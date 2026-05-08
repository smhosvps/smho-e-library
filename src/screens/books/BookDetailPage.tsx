/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Edit,
  Trash2,
  Star,
  BookOpen,
  Calendar,
  User,
  Globe,
  Tag,
  FileText,
  Clock,
  CheckCircle,
  Eye,
  Share2,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Loader2,
  Headphones,
  File,
} from "lucide-react";
import { toast } from "react-toastify";
import {
  useDeleteBookMutation,
  useGetBookQuery,
} from "@/redux/features/ebooksApi/ebookApi";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const BookDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading, error } = useGetBookQuery(id || "", {
    skip: !id,
    refetchOnMountOrArgChange: true,
  });

  const [deleteBook, { isLoading: isDeleting }] = useDeleteBookMutation();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [expandedChapter, setExpandedChapter] = useState<string | null>(null);

  const book = data?.data;

  const handleDelete = async () => {
    if (!book) return;
    try {
      await deleteBook(book._id).unwrap();
      toast.success("Book deleted successfully!");
      navigate("/dashboard/manage-book");
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to delete book");
    } finally {
      setShowDeleteDialog(false);
    }
  };

  const handleShare = () => {
    if (navigator.share && book) {
      navigator.share({
        title: book.name || book.title,
        text: `Check out "${book.name || book.title}" by ${book.author}`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  const toggleChapter = (chapterId: string) => {
    setExpandedChapter(expandedChapter === chapterId ? null : chapterId);
  };

  const averageRating = () => {
    if (!book?.ratings || !Array.isArray(book.ratings) || book.ratings.length === 0) {
      return book?.rating || 0;
    }
    const sum = book.ratings.reduce((acc: number, curr: any) => {
      const rating = typeof curr === 'object' ? curr.rating || curr.value || 0 : Number(curr) || 0;
      return acc + rating;
    }, 0);
    return sum / book.ratings.length;
  };

  const totalReviews = () => {
    if (book?.reviews) {
      if (Array.isArray(book.reviews)) return book.reviews.length;
      if (typeof book.reviews === 'number') return book.reviews;
    }
    return book?.ratings?.length || 0;
  };

  // Helper to check if a format is available
  const hasFormat = (format: string) => {
    return book?.format && Array.isArray(book.format) && book.format.includes(format);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-yellow-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading book details...</p>
        </div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center p-6">
        <Card className="max-w-md w-full bg-gray-800/50 border-gray-700">
          <CardContent className="pt-6 text-center">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/20">
              <AlertCircle className="w-8 h-8 text-red-400" />
            </div>
            <h2 className="text-2xl font-bold text-white text-center mb-2">
              Book Not Found
            </h2>
            <p className="text-gray-400 text-center mb-6">
              The book you're looking for doesn't exist or has been removed.
            </p>
            <Link
              to="/dashboard/manage-book"
              className="inline-flex items-center gap-2 px-6 py-3 bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-semibold rounded-lg transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Ebooks
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1b2e39] px-4 py-8">
      {/* Header with back button */}
      <div>
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-800/50 pb-10 text-2xl rounded-lg transition flex gap-3 items-center">
          <ArrowLeft className="w-8 h-8 text-yellow-400" />
          Back
        </button>
      </div>

      <div className="">
        <div className="">
          {/* Header Actions */}
          <Card className="bg-[#13242e] border-gray-700 mb-8 rounded-[10px]">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                    {book.name || book.title}
                  </h1>
                  <p className="text-gray-400">by {book.author}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    to={`/dashboard/ebooks/edit/${book._id}`}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-semibold rounded-full transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </Link>
                  <Button
                    variant="outline"
                    onClick={() => setShowDeleteDialog(true)}
                    disabled={isDeleting}
                    className="bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded-full border-red-500/20 hover:border-red-500/30"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Book Cover & Basic Info, Chapters etc */}
            <div className="lg:col-span-2 space-y-6">
              {/* Book Cover & Stats */}
              <Card className="bg-[#13242e] border-gray-700 rounded-[10px]">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row gap-8">
                    {/* Book Cover */}
                    <div className="md:w-1/3">
                      <div className="aspect-[3/4] rounded-lg overflow-hidden shadow-lg border border-gray-700/50">
                        <img
                          src={book.image?.url || book.thumbnail || "https://via.placeholder.com/300x400"}
                          alt={book.name || book.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "https://via.placeholder.com/300x400";
                          }}
                        />
                      </div>

                      {/* Quick Stats */}
                      <div className="mt-6">
                        <div className="text-center p-3 bg-yellow-500/10 rounded-[6px] border border-yellow-500/20">
                          <div className="text-2xl font-bold text-yellow-400">
                            {averageRating().toFixed(1)}
                          </div>
                          <div className="text-xs text-yellow-400/80">Rating</div>
                        </div>
                      </div>
                    </div>

                    {/* Book Info */}
                    <div className="md:w-2/3">
                      <div className="mb-6">
                        <div className="flex items-center gap-2 mb-4">
                          {book.featured && (
                            <Badge className="bg-purple-500/10 text-purple-400 border-purple-500/20">
                              Featured
                            </Badge>
                          )}
                          {book.popular && (
                            <Badge className="bg-yellow-500/10 text-yellow-400 border-yellow-500/20">
                              Popular
                            </Badge>
                          )}
                          {book.free && (
                            <Badge className="bg-green-500/10 text-green-400 border-green-500/20">
                              Free
                            </Badge>
                          )}
                        </div>

                        <div className="flex items-center gap-4 mb-6">
                          <div className="flex items-center gap-1">
                            <Star className="w-5 h-5 text-yellow-400 fill-current" />
                            <span className="font-medium text-white">
                              {averageRating().toFixed(1)}
                            </span>
                            <span className="text-gray-400">
                              ({totalReviews()} reviews)
                            </span>
                          </div>
                        </div>

                        <div className="mb-6">
                          <h3 className="font-medium text-white mb-2">
                            Description
                          </h3>
                          <p className="text-gray-300 leading-relaxed">
                            {book.description || "No description available."}
                          </p>
                        </div>

                        {/* Price & Action Button */}
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-3xl font-bold text-white">
                              {book.free
                                ? "Free"
                                : `${book.currency || "$"} ${(book.price || 0).toFixed(2)}`}
                            </div>
                            <div className="text-sm text-gray-400">
                              One-time purchase
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Long Description */}
              <Card className="bg-[#13242e] border-gray-700 rounded-[10px]">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    About This Book
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-invert max-w-none">
                    <p className="text-gray-300 leading-relaxed whitespace-pre-line">
                      {book.longDescription || book.description || "No detailed description available."}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Chapters */}
              {book.chapters && Array.isArray(book.chapters) && book.chapters.length > 0 && (
                <Card className="bg-[#13242e] border-gray-700 rounded-[10px] overflow-hidden">
                  <CardHeader className="border-b border-gray-700/50">
                    <CardTitle className="text-white flex items-center gap-2">
                      <BookOpen className="w-5 h-5" />
                      Table of Contents
                      <span className="text-sm font-normal text-gray-400">
                        ({book.chapters.length} chapters)
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <div className="divide-y divide-gray-700/50">
                    {book.chapters.map((chapter: any, index: number) => {
                      const chapterId = chapter.id || chapter._id || `chapter_${index}`;
                      return (
                        <div
                          key={chapterId}
                          className="p-6 hover:bg-white/5 transition-colors"
                        >
                          <div
                            className="cursor-pointer"
                            onClick={() => toggleChapter(chapterId)}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-4">
                                <div className="w-8 h-8 bg-yellow-500/10 rounded-full flex items-center justify-center border border-yellow-500/20">
                                  <span className="text-yellow-400 font-bold">
                                    {index + 1}
                                  </span>
                                </div>
                                <div>
                                  <h4 className="font-medium text-white">
                                    {chapter.title || `Chapter ${index + 1}`}
                                  </h4>
                                  <div className="flex items-center gap-3 mt-1">
                                    <span className="text-sm text-gray-400 flex items-center gap-1">
                                      <Clock className="w-3 h-3" />
                                      {chapter.duration || "N/A"}
                                    </span>
                                    {chapter.freePreview && (
                                      <span className="text-sm text-green-400 flex items-center gap-1">
                                        <Eye className="w-3 h-3" />
                                        Free Preview
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <button className="text-gray-400 hover:text-white">
                                {expandedChapter === chapterId ? (
                                  <ChevronUp className="w-5 h-5" />
                                ) : (
                                  <ChevronDown className="w-5 h-5" />
                                )}
                              </button>
                            </div>
                          </div>

                          {expandedChapter === chapterId && (
                            <div className="mt-4 pl-12">
                              {chapter.description && (
                                <p className="text-gray-300 mb-3">
                                  {chapter.description}
                                </p>
                              )}
                              {chapter.content && (
                                <Card className="bg-gray-900/50 border-gray-700/50 rounded-2xl">
                                  <CardContent className="p-4">
                                    <h5 className="font-medium text-white mb-2">
                                      Content Preview
                                    </h5>
                                    <div className="text-gray-300 line-clamp-3" dangerouslySetInnerHTML={{ __html: chapter.content }} />
                                  </CardContent>
                                </Card>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </Card>
              )}
            </div>

            {/* Right Column - Details & Metadata */}
            <div className="space-y-6">
              {/* Available Formats Card */}
              {book.format && book.format.length > 0 && (
                <Card className="bg-[#13242e] border-gray-700 rounded-[10px]">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <File className="w-5 h-5" />
                      Available Formats
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {book.format.map((fmt: string, idx: number) => (
                        <Badge
                          key={idx}
                          className="bg-blue-500/10 text-blue-400 border-blue-500/20 text-sm px-3 py-1"
                        >
                          {fmt}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Audio Player (if AUDIO format exists and audio URL is present) */}
              {hasFormat("AUDIO") && book.audio?.url && (
                <Card className="bg-[#13242e] border-gray-700 rounded-[10px]">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <Headphones className="w-5 h-5" />
                      Audio Narration
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <audio controls className="w-full rounded-lg">
                      <source src={book.audio.url} type="audio/mpeg" />
                      Your browser does not support the audio element.
                    </audio>
                    <p className="text-xs text-gray-400 mt-2">
                      Listen to the full audio version of this book.
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* PDF View Button (if PDF format exists and book path exists) */}
              {hasFormat("PDF") && book.path && (
                <Card className="bg-[#13242e] border-gray-700 rounded-[10px]">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      PDF Ebook
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button
                      onClick={() => window.open(`http://localhost:4000/api/v1/ebooks/view/${book._id}`, "_blank")}
                      className="w-full bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 border border-yellow-500/20 rounded-full flex items-center gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      View PDF
                    </Button>
                    <p className="text-xs text-gray-400 text-center mt-2">
                      Opens the PDF in a new tab
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Book Details Card (existing) */}
              <Card className="bg-[#13242e] border-gray-700 rounded-[10px]">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <BookOpen className="w-5 h-5" />
                    Book Details
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <User className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <div className="text-sm text-gray-400">Author</div>
                          <div className="font-medium text-white">
                            {book.author}
                          </div>
                          {book.authorBio && (
                            <div className="text-sm text-gray-400 mt-1">
                              {book.authorBio}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Calendar className="w-5 h-5 text-gray-400" />
                        <div>
                          <div className="text-sm text-gray-400">
                            Published Date
                          </div>
                          <div className="font-medium text-white">
                            {book.publishedDate ? new Date(book.publishedDate).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              }
                            ) : "Not specified"}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Globe className="w-5 h-5 text-gray-400" />
                        <div>
                          <div className="text-sm text-gray-400">Language</div>
                          <div className="font-medium text-white">
                            {book.language || "English"}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-gray-400" />
                        <div>
                          <div className="text-sm text-gray-400">Pages</div>
                          <div className="font-medium text-white">
                            {book.pages || 0} pages
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Clock className="w-5 h-5 text-gray-400" />
                        <div>
                          <div className="text-sm text-gray-400">Duration</div>
                          <div className="font-medium text-white">
                            {book.duration || "N/A"}
                          </div>
                        </div>
                      </div>
                    </div>

                    <Separator className="bg-gray-700/50" />

                    {/* Tags */}
                    <div>
                      <h4 className="font-medium text-white mb-3 flex items-center gap-2">
                        <Tag className="w-4 h-4" />
                        Tags
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {book.tags && Array.isArray(book.tags) && book.tags.length > 0
                          ? book.tags.map((tag: string, index: number) => (
                            <Badge
                              key={index}
                              variant="outline"
                              className="bg-gray-700 text-gray-300 border-gray-600"
                            >
                              {tag}
                            </Badge>
                          ))
                          : (
                            <span className="text-gray-400 text-sm">No tags</span>
                          )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Technical Details */}
              <Card className="bg-[#13242e] border-gray-700 rounded-[10px]">
                <CardHeader>
                  <CardTitle className="text-white">Technical Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="text-sm text-gray-400">ISBN</div>
                      <div className="font-medium text-white">
                        {book.isbn || "Not Available"}
                      </div>
                    </div>

                    <div>
                      <div className="text-sm text-gray-400">Publisher</div>
                      <div className="font-medium text-white">
                        {book.publisher || "Self-published"}
                      </div>
                    </div>

                    <div>
                      <div className="text-sm text-gray-400">Category</div>
                      <div className="font-medium text-white">
                        {book.category || "Uncategorized"}
                      </div>
                    </div>

                    <div>
                      <div className="text-sm text-gray-400">Created On</div>
                      <div className="font-medium text-white">
                        {book.createdAt ? new Date(book.createdAt).toLocaleDateString() : "N/A"}
                      </div>
                    </div>

                    <div>
                      <div className="text-sm text-gray-400">Last Updated</div>
                      <div className="font-medium text-white">
                        {book.updatedAt ? new Date(book.updatedAt).toLocaleDateString() : "N/A"}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card className="bg-[#13242e] border-gray-700 rounded-[10px]">
                <CardHeader>
                  <CardTitle className="text-white">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Button
                      onClick={handleShare}
                      variant="outline"
                      className="w-full bg-green-500/10 rounded-[6px] text-green-400 border-green-500/20 hover:bg-green-500/20 hover:border-green-500/30"
                    >
                      <Share2 className="w-4 h-4 mr-2" />
                      Share with Team
                    </Button>

                    <Link to={`/dashboard/ebooks/edit/${book._id}`} className="block">
                      <Button
                        variant="outline"
                        className="w-full bg-gray-700/50 text-gray-300 border-gray-600 hover:bg-gray-700 hover:border-gray-500 rounded-[6px]"
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Edit Details
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Status Badges */}
              <Card className="bg-[#13242e] border-gray-700 rounded-[10px]">
                <CardHeader>
                  <CardTitle className="text-white">Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-300">Featured</span>
                      <div
                        className={`flex items-center gap-2 ${book.featured ? "text-green-400" : "text-gray-500"
                          }`}
                      >
                        {book.featured ? (
                          <CheckCircle className="w-5 h-5 fill-current" />
                        ) : (
                          <div className="w-5 h-5 border-2 border-gray-600 rounded-full"></div>
                        )}
                        <span>{book.featured ? "Yes" : "No"}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-gray-300">Popular</span>
                      <div
                        className={`flex items-center gap-2 ${book.popular ? "text-green-400" : "text-gray-500"
                          }`}
                      >
                        {book.popular ? (
                          <CheckCircle className="w-5 h-5 fill-current" />
                        ) : (
                          <div className="w-5 h-5 border-2 border-gray-600 rounded-full"></div>
                        )}
                        <span>{book.popular ? "Yes" : "No"}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-gray-300">Free Book</span>
                      <div
                        className={`flex items-center gap-2 ${book.free ? "text-green-400" : "text-gray-500"
                          }`}
                      >
                        {book.free ? (
                          <CheckCircle className="w-5 h-5 fill-current" />
                        ) : (
                          <div className="w-5 h-5 border-2 border-gray-600 rounded-full"></div>
                        )}
                        <span>{book.free ? "Yes" : "No"}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Alert Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="bg-[#1b2e39] border-gray-700 text-white !rounded-[10px]">
          <AlertDialogHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-500/10 rounded-full">
                <AlertCircle className="w-6 h-6 text-red-400" />
              </div>
              <AlertDialogTitle>Delete Book</AlertDialogTitle>
            </div>
            <AlertDialogDescription className="text-gray-400">
              Are you sure you want to delete{" "}
              <strong className="text-white">"{book.name || book.title}"</strong>?
              This action cannot be undone and all associated data will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-gray-600 text-gray-300 hover:bg-gray-700 rounded-full">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border-red-500/20 rounded-full"
            >
              {isDeleting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                  Deleting...
                </>
              ) : (
                "Delete Book"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default BookDetailPage;