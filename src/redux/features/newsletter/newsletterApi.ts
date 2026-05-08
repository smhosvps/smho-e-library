import { api } from "@/redux/api/apiSlice";

export const newsletterApi = api.injectEndpoints({
  endpoints: (builder) => ({
    addNewsletter: builder.mutation({
      query: ({ email }) => ({
        url: "subscribe",
        method: "POST",
        body: { email },
      }),
    }),
    getNewsletters: builder.query({
      query: () => ({
        url: "get-all-newsletter",
        method: "GET",
      }),
    }),
    deleteNewsletter: builder.mutation({
      query: (id) => ({
        url: `delete-newsletter/${id}`,
        method: "DELETE",
      }),
    }),
  }),
});

export const {
  useAddNewsletterMutation,
  useGetNewslettersQuery,
  useDeleteNewsletterMutation,
} = newsletterApi;
