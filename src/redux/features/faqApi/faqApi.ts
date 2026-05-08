import { api } from "../../api/apiSlice";

export const faqApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Public endpoints
    getFAQs: builder.query({
      query: (params) => ({
        url: 'faq-public',
        params,
      }),
    }),

    getFAQCategories: builder.query<string[], void>({
      query: () => 'faq-categories',
    }),

    getFAQById: builder.query({
      query: (id) => `faq/${id}`,
    }),

    // Admin endpoints
    createFAQ: builder.mutation({
      query: (faqData) => ({
        url: 'create-faq',
        method: 'POST',
        body: faqData,
      }),
    }),

    getAdminFAQs: builder.query({
      query: (params) => ({
        url: 'admin/faq-all',
        params,
      }),
    }),

    updateFAQ: builder.mutation({
      query: ({ id, data }) => ({
        url: `edit-faq/${id}`,
        method: 'PUT',
        body: data,
      }),
    }),

    deleteFAQ: builder.mutation({
      query: (id) => ({
        url: `delete-faq/${id}`,
        method: 'DELETE',
      }),
    }),

    toggleFAQStatus: builder.mutation({
      query: (id) => ({
        url: `toggle/${id}/toggle`,
        method: 'PATCH',
      }),
    }),
  }),
});

export const {
  useGetFAQsQuery,
  useGetFAQCategoriesQuery,
  useGetFAQByIdQuery,
  useCreateFAQMutation,
  useGetAdminFAQsQuery,
  useUpdateFAQMutation,
  useDeleteFAQMutation,
  useToggleFAQStatusMutation,
} = faqApi;