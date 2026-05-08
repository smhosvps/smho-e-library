import { api } from "@/redux/api/apiSlice";

export const purchaseApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Create new order
    createOrder: builder.mutation({
      query: (orderData) => ({
        url: "create-book-order",
        method: "POST",
        body: orderData,
      }),
    }),

    // Verify payment
    verifyPayment: builder.mutation({
      query: (paymentData) => ({
        url: `verify-book-payment/${paymentData.orderId}/verify/${paymentData.userId}`,
        method: "POST",
        body: paymentData,
      }),
    }),

    // Delete purchase - ADD THIS
    deletePurchase: builder.mutation({
      query: (orderId) => ({
        url: `delete-order/${orderId}`,
        method: "DELETE",
      }),
    }),

    // Get user orders
    getUserOrders: builder.query({
      query: (userId) => ({
        url: `get-my-order/${userId}`,
      }),
    }),

    // Get single order
    getOrderById: builder.query({
      query: (orderId) => `get-order/${orderId}`,
    }),

    // Get user library
    getUserLibrary: builder.query({
      query: () => ({
        url: "/orders/library",
      }),
    }),

    // Cancel order
    cancelOrder: builder.mutation({
      query: (orderId) => ({
        url: `cancel-order/${orderId}/cancel`,
        method: "PUT",
      }),
    }),

    // Check book ownership
    checkBookOwnership: builder.query({
      query: (bookId) => `check-ownership/${bookId}`,
    }),

    checkUserBooks: builder.mutation({
      query: (data: { email: string; bookIds: string[] }) => ({
        url: "user-books",
        method: "POST",
        body: data,
      }),
    }),
    checkGiftEligibility: builder.mutation({
      query: (data: { email: string; bookIds: string[] }) => ({
        url: "gift-eligibility",
        method: "POST",
        body: data,
      }),
    }),
  }),
});

export const {
  useCreateOrderMutation,
  useVerifyPaymentMutation,
  useGetUserOrdersQuery,
  useGetOrderByIdQuery,
  useGetUserLibraryQuery,
  useCancelOrderMutation,
  useCheckBookOwnershipQuery,
  useDeletePurchaseMutation, // Export the new hook
  useCheckUserBooksMutation,
  useCheckGiftEligibilityMutation,
} = purchaseApi;
