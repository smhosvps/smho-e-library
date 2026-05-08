import { api } from "@/redux/api/apiSlice";

export interface Video {
  _id: string;
  videoId: string;
  status: string;
  title: string;
  description: string;
  duration: string;
  createdAt: string;
  updatedAt: string;
}

export interface VideoResponse {
  success: boolean;
  message: string;
  savedLive?: Video;
  updatedLive?: Video;
  live?: Video;
}

export interface VideosResponse {
  success: boolean;
  live: Video[];
}

export interface CreateVideoRequest {
  videoId: string;
  status: string;
  title: string;
  description: string;
  duration: string;
}

export interface UpdateVideoRequest {
  videoId?: string;
  status?: string;
  title?: string;
  description?: string;
  duration?: string;
}

export const videoApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Get all videos
    getAllVideos: builder.query<VideosResponse, void>({
      query: () => "all-live-stream",
    }),

    // Get single video
    getVideo: builder.query<VideoResponse, string>({
      query: (id) => `latest-video/${id}`,
    }),

    // Create video
    createVideo: builder.mutation<VideoResponse, CreateVideoRequest>({
      query: (newVideo) => ({
        url: "create-video",
        method: "POST",
        body: newVideo,
      }),
    }),

    // Update video
    updateVideo: builder.mutation<
      VideoResponse,
      { id: string; data: UpdateVideoRequest }
    >({
      query: ({ id, data }) => ({
        url: `update-video/${id}`,
        method: "PUT",
        body: data,
      }),
    }),

    // Delete single video
    deleteVideo: builder.mutation<
      { success: boolean; message: string },
      string
    >({
      query: (id) => ({
        url: `delete-video/${id}`,
        method: "DELETE",
      }),
    }),
    // Bulk delete videos - NEW ENDPOINT
    bulkDeleteVideos: builder.mutation({
      query: ({ ids }) => ({
        url: "bulk-delete-streams",
        method: "POST",
        body: { ids },
      }),
    }),
  }),
});

export const {
  useGetAllVideosQuery,
  useGetVideoQuery,
  useCreateVideoMutation,
  useUpdateVideoMutation,
  useDeleteVideoMutation,
  useBulkDeleteVideosMutation,
} = videoApi;
