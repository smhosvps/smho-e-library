import { api } from "@/redux/api/apiSlice";

export const sliderApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Public – active slides
    getSlides: builder.query({
      query: () => "get-slider-items",
    }),
    // Admin – all slides
    getAllSlides: builder.query({
      query: () => "get-slider-items-admin",
    }),
    getSlideById: builder.query({
      query: (id) => `get-slider-item/${id}`,
    }),
    createSlide: builder.mutation({
      query: (newSlide) => ({
        url: "create-slider-item",
        method: "POST",
        body: newSlide,
      }),
    }),
    updateSlide: builder.mutation({
      query: ({ id, ...patch }) => ({
        url: `update-slider-item/${id}`,
        method: "PUT",
        body: patch,
      }),
    }),
    deleteSlide: builder.mutation({
      query: (id) => ({
        url: `delete-slider-item/${id}`,
        method: "DELETE",
      }),
    }),
  }),
});

export const {
  useGetSlidesQuery,
  useGetAllSlidesQuery,
  useGetSlideByIdQuery,
  useCreateSlideMutation,
  useUpdateSlideMutation,
  useDeleteSlideMutation,
} = sliderApi;
