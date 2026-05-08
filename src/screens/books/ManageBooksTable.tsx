/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  BookOpen,
  Plus,
  Filter,
  Grid,
  List,
  RefreshCw,
  AlertCircle,
  Eye,
  Edit,
  Trash2,
  Star,
} from "lucide-react";
import {
  useGetBooksQuery,
  useBulkdeleteBookMutation,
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Helper to get book status
const getBookStatus = (book: any) => {
  if (book.free) return { label: "Free", color: "bg-green-500/10 text-green-400 border-green-500/20" };
  if (book.featured) return { label: "Featured", color: "bg-purple-500/10 text-purple-400 border-purple-500/20" };
  return { label: "Published", color: "bg-blue-500/10 text-blue-400 border-blue-500/20" };
};

export default function ManageBooksTable() {
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [selectedBooks, setSelectedBooks] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showBulkDeleteDialog, setShowBulkDeleteDialog] = useState(false);

  const { data, isLoading, error, refetch } = useGetBooksQuery({
    search: searchQuery,
    category: selectedCategory !== "all" ? selectedCategory : undefined,
    page: 1,
    limit: 100,
  });

  const [bulkDeleteBooks, { isLoading: isDeleting }] = useBulkdeleteBookMutation();

  const books = data?.data || [];
  const stats = {
    total: data?.total || 0,
    featured: books.filter((b: any) => b.featured).length,
    popular: books.filter((b: any) => b.popular).length,
    free: books.filter((b: any) => b.free).length,
    categories: [...new Set(books.map((b: any) => b.category))],
  };

  const handleBulkDelete = () => {
    if (selectedBooks.length === 0) {
      toast.warning("Please select books to delete");
      return;
    }
    setShowBulkDeleteDialog(true);
  };

  const confirmBulkDelete = async () => {
    try {
      await bulkDeleteBooks(selectedBooks).unwrap();
      toast.success(`${selectedBooks.length} books deleted successfully`);
      setSelectedBooks([]);
      refetch();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to delete books");
    } finally {
      setShowBulkDeleteDialog(false);
    }
  };

  const handleBulkFeatured = async () => {
    // This would need a bulk update endpoint; for now just a placeholder
    toast.info("Bulk featured update not implemented yet");
  };

  const handleRefresh = () => {
    refetch();
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 flex items-center justify-center">
        <Card className="max-w-md w-full bg-gray-800/50 border-gray-700 rounded-2xl p-6">
          <CardContent className="text-center">
            <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">
              Error Loading Ebooks
            </h2>
            <p className="text-gray-400 mb-6">
              Failed to load ebooks. Please try again.
            </p>
            <Button
              onClick={handleRefresh}
              className="bg-yellow-500 hover:bg-yellow-600 text-gray-900"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-[#1B2E39] to-gray-800 px-4 lg:px-6 py-6">
        {/* Header */}
        <div className="md:px-4">
          <div className="py-3">
            <h1 className="text-2xl md:text-3xl font-bold text-yellow-400">Digital Library</h1>
            <p className="text-gray-400">
              Manage your digital library with {stats.total} ebooks
            </p>
          </div>
        </div>

        <div className="md:px-4 py-8">
          <div className="">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <Card className="bg-[#13242e] border-gray-700 rounded-[10px]">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Total Ebooks</p>
                      <h3 className="text-2xl font-bold text-white mt-1">{stats.total}</h3>
                    </div>
                    <div className="p-3 bg-blue-500/10 rounded-[40px]">
                      <BookOpen className="w-6 h-6 text-blue-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-[#13242e] border-gray-700 rounded-[10px]">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Featured</p>
                      <h3 className="text-2xl font-bold text-white mt-1">{stats.featured}</h3>
                    </div>
                    <div className="p-3 bg-purple-500/10 rounded-[40px]">
                      <Star className="w-6 h-6 text-purple-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-[#13242e] border-gray-700 rounded-[10px]">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Popular</p>
                      <h3 className="text-2xl font-bold text-white mt-1">{stats.popular}</h3>
                    </div>
                    <div className="p-3 bg-orange-500/10 rounded-[40px]">
                      <Star className="w-6 h-6 text-orange-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-[#13242e] border-gray-700 rounded-[10px]">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Free</p>
                      <h3 className="text-2xl font-bold text-white mt-1">{stats.free}</h3>
                    </div>
                    <div className="p-3 bg-green-500/10 rounded-[40px]">
                      <BookOpen className="w-6 h-6 text-green-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Filters and Actions Bar */}
            <Card className="bg-[#13242e] border-gray-700 mb-6 rounded-[10px]">
              <CardContent className="p-4">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex flex-col sm:flex-row gap-3">
                      {/* Search */}
                      <div className="flex-1">
                        <div className="relative">
                          <Input
                            type="text"
                            placeholder="Search ebooks..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 bg-white/5 border-gray-600 text-white rounded-[6px] placeholder-gray-500"
                          />
                          <BookOpen className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                        </div>
                      </div>

                      {/* Category Filter */}
                      <div className="w-full sm:w-48">
                        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                          <SelectTrigger className="bg-white/5 border-gray-600 text-white rounded-[6px]">
                            <SelectValue placeholder="All Categories" />
                          </SelectTrigger>
                          <SelectContent className="bg-gray-800 border-gray-700 text-white rounded-[6px]">
                            <SelectItem value="all">All Categories</SelectItem>
                            {stats.categories.map((category: any) => (
                              <SelectItem key={category} value={category}>
                                {category}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Filter button (optional) */}
                      <Button
                        variant="outline"
                        className="bg-white/5 border-gray-600 hover:bg-white/10 text-gray-300 rounded-[6px]"
                      >
                        <Filter className="w-4 h-4 mr-2" />
                        Filters
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-col md:flex-row items-center gap-3">
                    {/* View Toggle */}
                    <div className="flex bg-white/5 border border-gray-600 rounded-[6px] overflow-hidden">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setViewMode("table")}
                        className={`px-3 py-2 h-auto rounded-[6px] ${
                          viewMode === "table"
                            ? "bg-yellow-500 text-gray-900 hover:bg-yellow-500"
                            : "text-gray-400 hover:text-white hover:bg-white/10"
                        }`}
                      >
                        <List className="w-5 h-5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setViewMode("grid")}
                        className={`px-3 py-2 h-auto rounded-[6px] ${
                          viewMode === "grid"
                            ? "bg-yellow-500 text-gray-900 hover:bg-yellow-500"
                            : "text-gray-400 hover:text-white hover:bg-white/10"
                        }`}
                      >
                        <Grid className="w-5 h-5" />
                      </Button>
                    </div>

                    {/* Refresh Button */}
                    <Button
                      variant="outline"
                      onClick={handleRefresh}
                      disabled={isLoading}
                      className="bg-white/5 border-gray-600 hover:bg-white/10 text-gray-300 rounded-[6px]"
                    >
                      <RefreshCw
                        className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`}
                      />
                      {isLoading ? "Refreshing..." : "Refresh"}
                    </Button>

                    {/* Add New Button */}
                    <Link
                      to="/dashboard/add-book"
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-gray-900 font-semibold rounded-full transition-all duration-300"
                    >
                      <Plus className="w-4 h-4" />
                      Add New
                    </Link>
                  </div>
                </div>

                {/* Bulk Actions */}
                {selectedBooks.length > 0 && (
                  <div className="mt-4 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-[10px]">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-yellow-500 flex items-center justify-center">
                          <span className="font-bold text-gray-900">
                            {selectedBooks.length}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-medium text-white">
                            {selectedBooks.length} books selected
                          </h4>
                          <p className="text-sm text-gray-400">
                            Apply actions to all selected items
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          onClick={handleBulkFeatured}
                          className="bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border-purple-500/20 rounded-full"
                        >
                          Mark Featured
                        </Button>
                        <Button
                          variant="outline"
                          onClick={handleBulkFeatured}
                          className="bg-gray-500/10 hover:bg-gray-500/20 text-gray-400 border-gray-500/20 rounded-full"
                        >
                          Unmark Featured
                        </Button>
                        <Button
                          variant="outline"
                          onClick={handleBulkDelete}
                          className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border-red-500/20 rounded-full"
                        >
                          Delete Selected
                        </Button>
                        <Button
                          variant="ghost"
                          onClick={() => setSelectedBooks([])}
                          className="text-gray-300 hover:text-white hover:bg-white/10 rounded-full"
                        >
                          Clear
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Content */}
            <Card className="bg-[#13242e] border-gray-700 overflow-hidden">
              {viewMode === "table" ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-700/50">
                        <th className="py-3 px-4 text-left">
                          <input
                            type="checkbox"
                            checked={selectedBooks.length === books.length && books.length > 0}
                            onChange={() => {
                              if (selectedBooks.length === books.length) {
                                setSelectedBooks([]);
                              } else {
                                setSelectedBooks(books.map((b: any) => b._id));
                              }
                            }}
                            className="w-4 h-4 text-yellow-500 rounded border-gray-600 bg-gray-800 focus:ring-yellow-400"
                          />
                        </th>
                        <th className="py-3 px-4 text-left text-sm font-medium text-gray-400">Book</th>
                        <th className="py-3 px-4 text-left text-sm font-medium text-gray-400">Category</th>
                        <th className="py-3 px-4 text-left text-sm font-medium text-gray-400">Price</th>
                        <th className="py-3 px-4 text-left text-sm font-medium text-gray-400">Status</th>
                        <th className="py-3 px-4 text-left text-sm font-medium text-gray-400">Actions</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700/50">
                      {isLoading ? (
                        Array.from({ length: 5 }).map((_, i) => (
                          <tr key={i} className="animate-pulse">
                            <td className="py-4 px-4"><div className="h-4 bg-gray-700 rounded w-4"></div></td>
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-16 bg-gray-700 rounded"></div>
                                <div className="space-y-2">
                                  <div className="h-4 bg-gray-700 rounded w-32"></div>
                                  <div className="h-3 bg-gray-700 rounded w-24"></div>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-4"><div className="h-4 bg-gray-700 rounded w-20"></div></td>
                            <td className="py-4 px-4"><div className="h-4 bg-gray-700 rounded w-16"></div></td>
                            <td className="py-4 px-4"><div className="h-6 bg-gray-700 rounded w-20"></div></td>
                            <td className="py-4 px-4">
                              <div className="flex gap-2">
                                <div className="h-8 bg-gray-700 rounded w-8"></div>
                                <div className="h-8 bg-gray-700 rounded w-8"></div>
                                <div className="h-8 bg-gray-700 rounded w-8"></div>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : books.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center">
                            <BookOpen className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-300 mb-2">No ebooks found</h3>
                            <p className="text-gray-500 mb-6">
                              {searchQuery
                                ? "Try adjusting your search or filters"
                                : "Start by adding your first ebook"}
                            </p>
                            <Link
                              to="/dashboard/add-book"
                              className="inline-flex items-center gap-2 px-4 py-2.5 bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-semibold rounded-lg transition-colors"
                            >
                              <Plus className="w-4 h-4" />
                              Add New Ebook
                            </Link>
                          </td>
                        </tr>
                      ) : (
                        books.map((book: any) => {
                          const status = getBookStatus(book);
                          return (
                            <tr key={book._id} className="hover:bg-white/5 transition-colors">
                              <td className="py-4 px-4">
                                <input
                                  type="checkbox"
                                  checked={selectedBooks.includes(book._id)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedBooks([...selectedBooks, book._id]);
                                    } else {
                                      setSelectedBooks(selectedBooks.filter(id => id !== book._id));
                                    }
                                  }}
                                  className="w-4 h-4 text-yellow-500 rounded border-gray-600 bg-gray-800 focus:ring-yellow-400"
                                />
                              </td>
                              <td className="py-4 px-4">
                                <div className="flex items-center gap-3">
                                  <img
                                    src={book.image.url}
                                    alt={book.name}
                                    className="w-12 h-16 object-cover rounded"
                                  />
                                  <div>
                                    <h4 className="font-medium text-white truncate max-w-xs">{book.name}</h4>
                                    <p className="text-sm text-gray-400">{book.author}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <Badge variant="outline" className="bg-gray-700 text-gray-300 border-gray-600">
                                  {book.category}
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <div className="font-medium text-white">
                                  {book.free ? "Free" : `${book.currency} ${book.price}`}
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <Badge variant="outline" className={status.color}>
                                  {status.label}
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <div className="flex items-center gap-2">
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <Link
                                          to={`/dashboard/ebooks/${book._id}`}
                                          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                                        >
                                          <Eye className="w-4 h-4 text-gray-400" />
                                        </Link>
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        <p>View Book</p>
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>

                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <Link
                                          to={`/dashboard/ebooks/edit/${book._id}`}
                                          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                                        >
                                          <Edit className="w-4 h-4 text-gray-400" />
                                        </Link>
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        <p>Edit Book</p>
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>

                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          onClick={() => {
                                            setSelectedBooks([book._id]);
                                            handleBulkDelete();
                                          }}
                                          className="p-2 hover:bg-red-500/10 text-red-400"
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </Button>
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        <p>Delete Book</p>
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {isLoading ? (
                      Array.from({ length: 8 }).map((_, i) => (
                        <Card key={i} className="bg-gray-800/50 border-gray-700 animate-pulse">
                          <div className="h-48 bg-gray-700 rounded-t-lg"></div>
                          <CardContent className="p-4">
                            <div className="h-4 bg-gray-700 rounded mb-2"></div>
                            <div className="h-3 bg-gray-700 rounded w-3/4"></div>
                          </CardContent>
                        </Card>
                      ))
                    ) : books.length === 0 ? (
                      <div className="col-span-full text-center py-12">
                        <BookOpen className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-300 mb-2">No ebooks found</h3>
                        <p className="text-gray-500 mb-6">
                          {searchQuery
                            ? "Try adjusting your search or filters"
                            : "Start by adding your first ebook"}
                        </p>
                        <Link
                          to="/dashboard/add-book"
                          className="inline-flex items-center gap-2 px-4 py-2.5 bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-semibold rounded-lg"
                        >
                          <Plus className="w-4 h-4" />
                          Add New Ebook
                        </Link>
                      </div>
                    ) : (
                      books.map((book: any) => {
                        const status = getBookStatus(book);
                        return (
                          <Card
                            key={book._id}
                            className="bg-gray-800/50 border-gray-700 rounded-[10px] hover:border-yellow-500/30 transition-all duration-300 overflow-hidden"
                          >
                            <div className="relative">
                              <img
                                src={book.image.url}
                                alt={book.name}
                                className="w-full h-48 object-contain"
                              />
                              <div className="absolute top-2 right-2">
                                <input
                                  type="checkbox"
                                  checked={selectedBooks.includes(book._id)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedBooks([...selectedBooks, book._id]);
                                    } else {
                                      setSelectedBooks(selectedBooks.filter(id => id !== book._id));
                                    }
                                  }}
                                  className="w-5 h-5 text-yellow-500 rounded border-gray-600 bg-gray-800 focus:ring-yellow-400"
                                />
                              </div>
                              <div className="absolute top-2 left-2">
                                <Badge className={status.color}>
                                  {status.label}
                                </Badge>
                              </div>
                              {book.free && (
                                <Badge className="absolute bottom-2 left-2 bg-green-500/20 backdrop-blur-sm text-green-300 border-green-500/30">
                                  Free
                                </Badge>
                              )}
                            </div>
                            <CardContent className="p-4">
                              <h3 className="font-bold text-white truncate mb-1">
                                {book.name}
                              </h3>
                              <p className="text-sm text-gray-400 truncate mb-2">
                                {book.author}
                              </p>
                              <div className="flex items-center justify-between mb-3">
                                <span className="font-bold text-white">
                                  {book.free ? "Free" : `${book.currency} ${book.price}`}
                                </span>
                                <div className="flex items-center gap-1">
                                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                                  <span className="text-sm text-gray-300">
                                    {book.rating?.toFixed(1) || '0.0'}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Link
                                  to={`/dashboard/ebooks/${book._id}`}
                                  className="flex-1 px-3 py-1.5 text-center bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 rounded-full border border-yellow-500/20 text-sm transition-colors"
                                >
                                  View
                                </Link>
                                <Link
                                  to={`/dashboard/ebooks/edit/${book._id}`}
                                  className="flex-1 px-3 py-1.5 text-center bg-white/10 hover:bg-white/20 text-gray-300 rounded-full border border-gray-500/20 text-sm transition-colors"
                                >
                                  Edit
                                </Link>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })
                    )}
                  </div>
                </CardContent>
              )}
            </Card>
          </div>
        </div>
      </div>

      {/* Bulk Delete Alert Dialog */}
      <AlertDialog open={showBulkDeleteDialog} onOpenChange={setShowBulkDeleteDialog}>
        <AlertDialogContent className="bg-gray-800 border-gray-700 text-white">
          <AlertDialogHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-500/10 rounded-full">
                <AlertCircle className="w-6 h-6 text-red-400" />
              </div>
              <AlertDialogTitle>Delete {selectedBooks.length} Books</AlertDialogTitle>
            </div>
            <AlertDialogDescription className="text-gray-400">
              Are you sure you want to delete {selectedBooks.length} selected books? 
              This action cannot be undone and all associated images will be removed from Cloudinary.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-gray-600 text-gray-300 hover:bg-gray-700">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmBulkDelete}
              disabled={isDeleting}
              className="bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border-red-500/20"
            >
              {isDeleting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                  Deleting...
                </>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4 mr-2" />
                  Delete {selectedBooks.length} Books
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}