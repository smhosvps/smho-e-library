import { api } from "@/redux/api/apiSlice";

export const userApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // endpoins here
    register: builder.mutation({
      query: ({
        firstName,
        lastName,
        email,
        password,
        role,
        address,
        country,
        dateOfBirth,
        gender,
        register_source,
        register_device,
      }: any) => ({
        url: "register-user",
        method: "POST",
        body: {
          firstName,
          lastName,
          email,
          password,
          role,
          address,
          country,
          dateOfBirth,
          gender,
          register_source,
          register_device,
        },
        credentials: "include" as const,
      }),
    }),

    // new apis
    getUsersNew: builder.query({
      query: (params) => ({
        url: "get-all-users-new",
        params,
      }),
    }),

    // Get single user
    getUserNewById: builder.query({
      query: (userId) => `get-user-byid-new/${userId}`,
    }),

    // Update user status
    updateUserStatus: builder.mutation({
      query: ({ userId, status }) => ({
        url: `update-user-status-new/${userId}/status`,
        method: "PUT",
        body: { status },
      }),
    }),

    // Update user role
    updateUserRoleNew: builder.mutation({
      query: ({ userId, role }) => ({
        url: `update-user-role-new/${userId}/role`,
        method: "PUT",
        body: { role },
      }),
    }),

    // Approve user deletion
    approveUserDeletion: builder.mutation({
      query: (userId) => ({
        url: `update-user-approve-deletion/${userId}/approve-deletion`,
        method: "PUT",
      }),
    }),

    // Reject user deletion
    rejectUserDeletion: builder.mutation({
      query: (userId) => ({
        url: `update-user-approve-rejection/${userId}/reject-deletion`,
        method: "PUT",
      }),
    }),

    // Permanently delete user
    permanentlyDeleteUser: builder.mutation({
      query: (userId) => ({
        url: `update-user-approve-deletion/${userId}`,
        method: "DELETE",
      }),
    }),
    //new apis-end

    addUser: builder.mutation({
      query: (userData) => ({
        url: "add-user-admin",
        method: "POST",
        body: userData,
      }),
    }),

    getUsers: builder.query({
      query: () => "admin-all-users",
    }),

    updateUser: builder.mutation({
      query: ({ id, ...updates }) => ({
        url: `admin-edit-users/${id}`,
        method: "PUT",
        body: updates,
      }),
    }),

    deleteUser: builder.mutation({
      query: (id) => ({
        url: `delete-user/${id}`,
        method: "DELETE",
      }),
    }),

    getDetailUser: builder.query({
      query: (id) => `single-user/${id}`,
    }),

    addUserProperty: builder.mutation({
      query: (data: { userId: string; property: string }) => ({
        url: "/add-property",
        method: "POST",
        body: data,
      }),
    }),
    removeUserProperty: builder.mutation({
      query: (data: { userId: string }) => ({
        url: "/remove-property",
        method: "POST",
        body: data,
      }),
    }),

    activation: builder.mutation({
      query: ({ otp, email }: any) => ({
        url: "verify-otp",
        method: "POST",
        body: {
          otp,
          email,
        },
      }),
    }),
    resendOtp: builder.mutation({
      query: ({ email }: any) => ({
        url: "resent-otp",
        method: "POST",
        body: {
          email,
        },
      }),
    }),
    forgot_password: builder.mutation({
      query: ({ email }) => ({
        url: "forgot-password",
        method: "POST",
        // credentials: "include" as const,
        body: {
          email,
        },
      }),
    }),

    reset_password: builder.mutation({
      query: ({ email, otp, newPassword }) => ({
        url: "reset-password",
        method: "POST",
        // credentials: "include" as const,
        body: {
          email,
          otp,
          newPassword,
        },
      }),
    }),

    // Already In use

    updateAvatar: builder.mutation({
      query: (avatar) => ({
        url: "update-user-avatar",
        method: "PUT",
        body: { avatar },
        credentials: "include" as const,
      }),
    }),

    deleteMyAccount: builder.mutation({
      query: (userId: any) => ({
        url: `smhos-user/${userId}`,
        method: "DELETE",
      }),
    }),
    cancelDeletion: builder.mutation({
      query: (id: any) => ({
        url: `smhos-user/${id}/cancel-deletion`,
        method: "PATCH",
      }),
    }),
    getUserStatus: builder.query({
      query: (id: any) => `smhos-user/${id}/status`,
    }),

    updateUserData: builder.mutation({
      query: ({
        firstName,
        lastName,
        phoneNumber,
        dateOfBirth,
        address,
        country,
        email,
        gender,
      }) => ({
        url: "update-user-info",
        method: "PUT",
        body: {
          firstName,
          lastName,
          phoneNumber,
          dateOfBirth,
          address,
          country,
          email,
          gender,
        },
        credentials: "include" as const,
      }),
    }),

    updateUserPreference: builder.mutation({
      query: ({
        propertyDestinationCountry,
        propertyDestinationCity,
        propertyRating,
        propertyType,
        nightlyRate,
      }) => ({
        url: "update-user-info-preference",
        method: "PUT",
        body: {
          propertyDestinationCountry,
          propertyDestinationCity,
          propertyRating,
          propertyType,
          nightlyRate,
        },
        credentials: "include" as const,
      }),
    }),
    updateNotificationData: builder.mutation({
      query: ({ notification }) => ({
        url: "update-user-info-notification",
        method: "PUT",
        body: { notification },
        credentials: "include" as const,
      }),
    }),
    updatePassword: builder.mutation({
      query: ({ currentPassword, newPassword, id }) => ({
        url: `user/${id}/password`,
        method: "PUT",
        body: { currentPassword, newPassword },
        credentials: "include" as const,
      }),
    }),

    getAllUsers: builder.query({
      query: () => ({
        url: "get-users",
        method: "GET",
        credentials: "include" as const,
      }),
    }),
    getUserById: builder.query({
      query: (id) => ({
        url: `users/${id}`,
        method: "GET",
        credentials: "include" as const,
      }),
    }),
    getUserReports: builder.query({
      query: () => ({
        url: `users-report`,
        method: "GET",
        credentials: "include" as const,
      }),
    }),
    deleteUserAdmin: builder.mutation({
      query: (id) => ({
        url: `/delete-user-admin/${id}`,
        method: "DELETE",
        credentials: "include" as const,
      }),
    }),

    updateUserRole: builder.mutation({
      query: ({ role, id, isSuspend, reason }) => ({
        url: "update-user-role",
        method: "PUT",
        body: { role, id, isSuspend, reason },
        credentials: "include" as const,
      }),
    }),

    upgradePro: builder.mutation({
      query: ({ userId, paymentRef, amount }: any) => ({
        url: "upgrade-to-pro",
        method: "POST",
        body: { userId, paymentRef, amount },
        credentials: "include" as const,
      }),
    }),
  }),
});

export const {
  useAddUserMutation,
  useGetUsersQuery,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useGetDetailUserQuery,
  useAddUserPropertyMutation,
  useRemoveUserPropertyMutation,
  useDeleteUserAdminMutation,

  useUpdateAvatarMutation,
  useUpdateUserDataMutation,
  useUpdateNotificationDataMutation,
  useUpdatePasswordMutation,
  useGetAllUsersQuery,
  useGetUserByIdQuery,

  useUpdateUserRoleMutation,
  useGetUserReportsQuery,
  useUpdateUserPreferenceMutation,
  useUpgradeProMutation,

  useRegisterMutation,
  useActivationMutation,
  useForgot_passwordMutation,
  useReset_passwordMutation,
  useResendOtpMutation,

  useCancelDeletionMutation,
  useDeleteMyAccountMutation,
  useGetUserStatusQuery,

  // new
  useGetUsersNewQuery,
  useGetUserNewByIdQuery,
  useUpdateUserStatusMutation,
  useUpdateUserRoleNewMutation,
  useApproveUserDeletionMutation,
  useRejectUserDeletionMutation,
  usePermanentlyDeleteUserMutation,
} = userApi;
