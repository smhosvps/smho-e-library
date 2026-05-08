import React, { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  useDeleteBookMutation,
  useBulkdeleteBookMutation,
} from "@/redux/features/ebooksApi/ebookApi";

import {
  Eye,
  Edit,
  Trash2,
  Star,
  Download,
  MoreVertical,
  AlertTriangle,
} from "lucide-react";

interface Book {
  _id: string;
  title: string;
  author: string;
  category: string;
  price: number;
  currency: string;
  image: {
    url: string;
    public_id: string;
  };
  rating: number;
  downloads: number;
  pages: number;
  format: string[];
  language: string;
  publisher: string;
  isbn?: string;
  featured: boolean;
  popular: boolean;
  free: boolean;
  createdAt: string;
  updatedAt: string;
}

interface EbooksTableProps {
  books: Book[];
  isLoading: boolean;
  selectedBooks: string[];
  onSelectionChange: (selectedIds: string[]) => void;
  onBooksDeleted?: () => void;
}

const EbooksTable: React.FC<EbooksTableProps> = ({
  books,
  isLoading,
  selectedBooks,
  onSelectionChange,
  onBooksDeleted,
}) => {
  const [deleteBook] = useDeleteBookMutation();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [bookToDelete, setBookToDelete] = useState<string | null>(null);
  const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);
  const [bulkDeleteBooks] = useBulkdeleteBookMutation();

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked && books.length > 0) {
      onSelectionChange(books.map((book) => book._id));
    } else {
      onSelectionChange([]);
    }
  };

  const handleSelectBook = (bookId: string) => {
    if (selectedBooks.includes(bookId)) {
      onSelectionChange(selectedBooks.filter((id) => id !== bookId));
    } else {
      onSelectionChange([...selectedBooks, bookId]);
    }
  };

  const handleDeleteClick = (bookId: string) => {
    setBookToDelete(bookId);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!bookToDelete) return;

    try {
      await deleteBook(bookToDelete).unwrap();
      toast.success("Book deleted successfully");
      if (onBooksDeleted) onBooksDeleted();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to delete book");
    } finally {
      setShowDeleteModal(false);
      setBookToDelete(null);
    }
  };

  const confirmBulkDelete = async () => {
    if (selectedBooks.length === 0) return;

    try {
      await bulkDeleteBooks(selectedBooks).unwrap();
      toast.success(`${selectedBooks.length} books deleted successfully`);
      onSelectionChange([]);
      if (onBooksDeleted) onBooksDeleted();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to delete books");
    } finally {
      setShowBulkDeleteModal(false);
    }
  };

  const getStatusBadge = (book: Book) => {
    if (book.featured) {
      return (
        <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
          Featured
        </span>
      );
    }
    if (book.popular) {
      return (
        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
          Popular
        </span>
      );
    }
    if (book.free) {
      return (
        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
          Free
        </span>
      );
    }
    return null;
  };

  // Delete Confirmation Modal
  const DeleteModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-red-100 rounded-full">
            <AlertTriangle className="w-6 h-6 text-red-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Delete Book</h3>
        </div>

        <p className="text-gray-600 mb-6">
          Are you sure you want to delete this book? This action cannot be
          undone.
        </p>

        <div className="flex justify-end gap-3">
          <button
            onClick={() => setShowDeleteModal(false)}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={confirmDelete}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </div>
      </div>
    </div>
  );

  // Bulk Delete Confirmation Modal
  const BulkDeleteModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-red-100 rounded-full">
            <AlertTriangle className="w-6 h-6 text-red-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">
            Delete {selectedBooks.length} Books
          </h3>
        </div>

        <p className="text-gray-600 mb-6">
          Are you sure you want to delete {selectedBooks.length} selected books?
          This action cannot be undone.
        </p>

        <div className="flex justify-end gap-3">
          <button
            onClick={() => setShowBulkDeleteModal(false)}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={confirmBulkDelete}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Delete {selectedBooks.length} Books
          </button>
        </div>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center space-x-4 animate-pulse">
              <div className="h-12 bg-gray-200 rounded w-full"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="p-12 text-center">
        <div className="text-gray-400 mb-4">
          <svg
            className="w-16 h-16 mx-auto"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No ebooks found
        </h3>
        <p className="text-gray-600">
          Start by adding your first ebook to the library
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                    checked={
                      selectedBooks.length === books.length && books.length > 0
                    }
                    onChange={handleSelectAll}
                  />
                  <span className="ml-2">SN</span>
                </div>
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Book
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Category
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Price
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Rating
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Downloads
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Status
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Created
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {books.map((book, index) => (
              <tr
                key={book._id}
                className={`hover:bg-gray-50 ${
                  selectedBooks.includes(book._id) ? "bg-blue-50" : ""
                }`}
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                      checked={selectedBooks.includes(book._id)}
                      onChange={() => handleSelectBook(book._id)}
                    />
                    <span className="ml-3 text-sm font-medium text-gray-900">
                      {index + 1}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center">
                    <div className="h-10 w-10 flex-shrink-0">
                      <img
                        className="h-10 w-10 rounded-lg object-cover"
                        src={book.image.url}
                        alt={book.title}
                        onError={(e) => {
                          e.currentTarget.src =
                            "https://via.placeholder.com/150x200?text=No+Image";
                        }}
                      />
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                        {book.title}
                      </div>
                      <div className="text-sm text-gray-500">{book.author}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full">
                    {book.category}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  <div className="font-medium">
                    {book.free ? (
                      <span className="text-green-600">Free</span>
                    ) : (
                      `${book.currency} ${book.price.toFixed(2)}`
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
                    <span className="text-sm font-medium">
                      {book.rating.toFixed(1)}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center text-sm text-gray-900">
                    <Download className="w-4 h-4 mr-1 text-gray-400" />
                    {book.downloads?.toLocaleString() || 0}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex flex-col gap-1">
                    {getStatusBadge(book)}
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        book.featured
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {book.format?.[0] || "PDF"}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(book.createdAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/ebooks/${book._id}`}
                      className="p-1 hover:bg-blue-50 rounded text-blue-600"
                      title="View"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                    <Link
                      to={`/ebooks/edit/${book._id}`}
                      className="p-1 hover:bg-gray-100 rounded text-gray-600"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => handleDeleteClick(book._id)}
                      className="p-1 hover:bg-red-50 rounded text-red-600"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button className="p-1 hover:bg-gray-100 rounded text-gray-600">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showDeleteModal && <DeleteModal />}
      {showBulkDeleteModal && <BulkDeleteModal />}
    </>
  );
};

export default EbooksTable;
