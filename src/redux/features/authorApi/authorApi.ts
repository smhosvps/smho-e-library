import { api } from "@/redux/api/apiSlice";

export const authorApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Public – active authors
    getAuthors: builder.query({
      query: () => "get-authors",
    }),
    // Admin – all authors
    getAllAuthors: builder.query({
      query: () => "get-authors-admin",
    }),
    getAuthorById: builder.query({
      query: (id) => `get-author/${id}`,
    }),
    createAuthor: builder.mutation({
      query: (newAuthor) => ({
        url: "create-author",
        method: "POST",
        body: newAuthor,
      }),
    }),
    updateAuthor: builder.mutation({
      query: ({ id, ...patch }) => ({
        url: `update-author/${id}`,
        method: "PUT",
        body: patch,
      }),
    }),
    deleteAuthor: builder.mutation({
      query: (id) => ({
        url: `delete-author/${id}`,
        method: "DELETE",
      }),
    }),

    getAuthorBooks: builder.query({
      query: (authorName) => `get-author-books/${encodeURIComponent(authorName)}`,
    }),
    getAuthorByName: builder.query({
      query: (name) => `get-author-by-name/${encodeURIComponent(name)}`,
    }),
  }),
});

export const {
  useGetAuthorsQuery,
  useGetAllAuthorsQuery,
  useGetAuthorByIdQuery,
  useCreateAuthorMutation,
  useUpdateAuthorMutation,
  useDeleteAuthorMutation,
  useGetAuthorBooksQuery,
  useGetAuthorByNameQuery,
} = authorApi;