import { api } from "@/redux/api/apiSlice";

export const currencyApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getCurrencies: builder.query({
      query: () => "get-currency",
    }),
    getCurrencyById: builder.query({
      query: (id) => `get-currency/${id}`,
    }),
    createCurrency: builder.mutation({
      query: (newCurrency) => ({
        url: "create-currency",
        method: "POST",
        body: newCurrency,
      }),
    }),
    updateCurrency: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `update-currency/${id}`,
        method: "PUT",
        body: data,
      }),
    }),
    deleteCurrency: builder.mutation({
      query: (id) => ({
        url: `delete-currency/${id}`,
        method: "DELETE",
      }),
    }),
  }),
});

export const {
  useGetCurrenciesQuery,
  useGetCurrencyByIdQuery,
  useCreateCurrencyMutation,
  useUpdateCurrencyMutation,
  useDeleteCurrencyMutation,
} = currencyApi;
