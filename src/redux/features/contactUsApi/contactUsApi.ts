import { api } from "@/redux/api/apiSlice";

export const contactUsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Send message
    sendMessage: builder.mutation({
      query: (messageData) => ({
        url: 'send-message',
        method: 'POST',
        body: messageData
      }),
    }),

    // Get all messages (admin)
    getAllMessages: builder.query({
      query: () => ({
        url: 'get-contact-us',
      }),
    }),

    // Get single message
    getMessage: builder.query({
      query: (id) => `get-message/${id}`,
    }),

    // Update message status
    updateMessageStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `update-contactus-message/${id}/status`,
        method: 'PUT',
        body: { status }
      }),
    }),

    // Delete message
    deleteMessage: builder.mutation({
      query: (id) => ({
        url: `delete-contactus-message/${id}`,
        method: 'DELETE'
      }),
    })
  })
});

export const {
  useSendMessageMutation,
  useGetAllMessagesQuery,
  useGetMessageQuery,
  useUpdateMessageStatusMutation,
  useDeleteMessageMutation
} = contactUsApi;