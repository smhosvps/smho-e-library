import { api } from "@/redux/api/apiSlice";


export const walletApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Query to get the full wallet details
    getWallet: builder.query({
      query: (userId) => `wallet/${userId}`,
    }),

    // Query to get Naira balance
    getNairaBalance: builder.query({
      query: (userId) => `wallet/${userId}/balance/naira`,
    }),

    // Query to get Dollar balance
    getDollarBalance: builder.query({
      query: (userId) => `wallet/${userId}/balance/dollar`,
    }),

    // Query to get Naira transactions
    getNairaTransactions: builder.query({
      query: (userId) => `wallet/${userId}/transactions/naira`,
    }),

    // Query to get Dollar transactions
    getDollarTransactions: builder.query({
      query: (userId) => `wallet/${userId}/transactions/dollar`,
    }),

    // Mutation to fund wallet
    fundWallet: builder.mutation({
      query: (body) => ({
        url: 'wallet/fund',
        method: 'POST',
        body,
      }),
    }),

    // Mutation to debit wallet
    debitWallet: builder.mutation({
      query: (body) => ({
        url: 'wallet/debit',
        method: 'POST',
        body,
      }),
      // Invalidate relevant caches after a successful debit operation
  
    }),

    // Mutation to refund wallet
    refundWallet: builder.mutation({
      query: (body) => ({
        url: 'wallet/refund',
        method: 'POST',
        body,
      }),
    }), 
  }),
});

// Export auto-generated hooks for usage in components
export const {
  useGetWalletQuery,
  useGetNairaBalanceQuery,
  useGetDollarBalanceQuery,
  useGetNairaTransactionsQuery,
  useGetDollarTransactionsQuery,
  useFundWalletMutation,
  useDebitWalletMutation,
  useRefundWalletMutation,
} = walletApi;

