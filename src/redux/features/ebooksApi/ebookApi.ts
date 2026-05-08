import { api } from "@/redux/api/apiSlice";

export const ebookApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Get all books with filters
    getBooks: builder.query({
      query: (params) => ({
        url: "all-ebooks",
        params: {
          page: params.page || 1,
          limit: params.limit || 10,
          ...(params.search && { search: params.search }),
          ...(params.category && { category: params.category }),
          ...(params.featured !== undefined && { featured: params.featured }),
          ...(params.popular !== undefined && { popular: params.popular }),
          ...(params.free !== undefined && { free: params.free }),
          ...(params.sortBy && { sortBy: params.sortBy }),
          ...(params.sortOrder && { sortOrder: params.sortOrder }),
        },
      }),
    }),

    getBookAll: builder.query({
      query: () => `all-page-ebooks`,
    }),

    // Get single book
    getBook: builder.query({
      query: (id) => `books/${id}/details`,
    }),
     getBookAudio: builder.query({
      query: (id) => `books/${id}/details-audio`,
    }),

    // Create book
    // createBook: builder.mutation({
    //   query: (bookData) => ({
    //     url: "create-ebooks",
    //     method: "POST",
    //     body: bookData,
    //   }),
    // }),

    createBook: builder.mutation({
      query: (formData) => ({
        url: "create-ebooks",
        method: "POST",
        body: formData,
        formData: true,
      }),
    }),



    updateBook: builder.mutation({
      query: ({ id, data }) => ({
        url: `edit-book/${id}`,
        method: "PUT",
        body: data,
        formData: true,
      }),
    }),

    // Delete book
    deleteBook: builder.mutation({
      query: (id) => ({
        url: `delete-ebook/${id}`,
        method: "DELETE",
      }),
    }),

    // Delete book
    bulkdeleteBook: builder.mutation({
      query: (ids) => ({
        url: "bulk-delete",
        method: "DELETE",
        body: { ids },
      }),
    }),

    // Bulk update featured status
    bulkUpdateFeatured: builder.mutation({
      query: ({ ids, featured }) => ({
        url: "books-features",
        method: "POST",
        body: { ids, featured },
      }),
    }),

    // Get featured books
    getFeaturedBooks: builder.query({
      query: () => "/books/featured",
    }),

    // Get popular books
    getPopularBooks: builder.query({
      query: () => "/books/popular",
    }),

    // Get free books
    getFreeBooks: builder.query({
      query: () => "/books/free",
    }),

    // Add review to book
    addReview: builder.mutation({
      query: ({ bookId, rating, comment }) => ({
        url: `reviews/${bookId}/reviews`,
        method: "POST",
        body: { rating, comment },
      }),
    }),

    getBookReviews: builder.query({
      query: ({ bookId, page = 1, limit = 10, sort = "-date" }) => ({
        url: `reviews/${bookId}/reviews`,
        params: { page, limit, sort },
      }),
    }),

    // Get user's review for a book
    getUserReview: builder.query({
      query: (bookId) => ({
        url: `reviews/${bookId}/my-review`,
      }),
    }),

    // Edit a review
    editReview: builder.mutation({
      query: ({ bookId, reviewId, ...body }) => ({
        url: `reviews/${bookId}/reviews/${reviewId}`,
        method: "PUT",
        body,
      }),
    }),

    // Delete a review
    deleteReview: builder.mutation({
      query: ({ bookId, reviewId }) => ({
        url: `reviews/${bookId}/reviews/${reviewId}`,
        method: "DELETE",
      }),
    }),

    // Mark review as helpful
    markReviewHelpful: builder.mutation({
      query: ({ bookId, reviewId }) => ({
        url: `reviews/${bookId}/reviews/${reviewId}/helpful`,
        method: "POST",
      }),
    }),

    // Get a specific review
    getReview: builder.query({
      query: ({ bookId, reviewId }) => ({
        url: `reviews/${bookId}/reviews/${reviewId}`,
      }),
    }),
    // Get user's favorites with pagination
    getFavorites: builder.query({
      query: ({ page = 1, limit = 20 }) => ({
        url: "favorites",
        params: { page, limit },
      }),
    }),

    // Add to favorites
    addFavorite: builder.mutation({
      query: (body) => ({
        url: "favorites",
        method: "POST",
        body,
      }),
    }),

    // Remove from favorites
    removeFavorite: builder.mutation({
      query: (bookId) => ({
        url: `favorites/${bookId}`,
        method: "DELETE",
      }),
    }),

    // Check if book is favorite
    checkFavorite: builder.query({
      query: (bookId) => `favorites/check/${bookId}`,
    }),

    geteBookByName: builder.query({
      query: (name) => `detail-ebook-by-name/${encodeURIComponent(name)}`,
    }),
    // Get related books by category
    getRelatedBooksById: builder.query({
      query: (bookId) => `books/${bookId}/related`,
    }),

    getRelatedBooksByCategory: builder.query({
      query: ({ category, excludeId }) =>
        `books/${encodeURIComponent(category)}/related?exclude=${excludeId}`,
    }),
  }),
});

export const {
  useGetBooksQuery,
  useGetBookQuery,
  useCreateBookMutation,
  useUpdateBookMutation,
  useDeleteBookMutation,
  useGetFeaturedBooksQuery,
  useGetPopularBooksQuery,
  useGetFreeBooksQuery,
  useBulkdeleteBookMutation,
  useBulkUpdateFeaturedMutation,
  useGetBookAllQuery,
  useGetBookAudioQuery,

  useGetBookReviewsQuery,
  useGetUserReviewQuery,
  useAddReviewMutation,
  useEditReviewMutation,
  useDeleteReviewMutation,
  useMarkReviewHelpfulMutation,
  useGetReviewQuery,
  useLazyGetUserReviewQuery,

  // favourite
  useGetFavoritesQuery,
  useAddFavoriteMutation,
  useRemoveFavoriteMutation,
  useCheckFavoriteQuery,
  useLazyCheckFavoriteQuery,
  useGeteBookByNameQuery,
  useGetRelatedBooksByIdQuery,
  useGetRelatedBooksByCategoryQuery,
} = ebookApi;
