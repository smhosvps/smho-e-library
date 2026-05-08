/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from "@/redux/api/apiSlice";

// Types
export interface ReadingProgress {
  _id: string;
  userId: string;
  bookId: string;
  currentChapter: number;
  currentParagraph: number;
  currentCharIndex: number;
  totalProgress: number;
  readingHistory: ReadingHistoryEntry[];
  lastReadAt: string;
  totalReadingTime: number;
  sessionsCount: number;
  lastPosition: LastPosition;
  highlights: Highlight[];
  bookmarks: BookmarkInterface[];
  lastSyncedAt: string;
  deviceInfo?: DeviceInfo;
  createdAt: string;
  updatedAt: string;
}

export interface ReadingHistoryEntry {
  chapter: number;
  paragraph: number;
  charIndex: number;
  timestamp: string;
  totalProgress: number;
  sessionDuration: number;
}

export interface LastPosition {
  chapter: number;
  paragraph: number;
  charIndex: number;
  timestamp: string;
}

export interface Highlight {
  id: string;
  text: string;
  color: string;
  note?: string;
  position: {
    chapter: number;
    paragraph: number;
    start: number;
    end: number;
  };
  createdAt: string;
}

export interface BookmarkInterface {
  chapter: number;
  paragraph: number;
  charIndex: number;
  title: string;
  note?: string;
  createdAt: string;
}

export interface DeviceInfo {
  deviceId: string;
  platform: string;
  appVersion: string;
}

export interface SaveProgressRequest {
  currentChapter: number;
  currentParagraph?: number;
  currentCharIndex?: number;
  totalProgress: number;
  sessionDuration?: number;
  deviceInfo?: DeviceInfo;
}

export interface SyncDataRequest {
  currentPosition: {
    chapter: number;
    paragraph: number;
    charIndex: number;
    totalProgress: number;
    timestamp: string;
  };
  highlights: Highlight[];
  bookmarks?: BookmarkInterface[];
  readingSession?: {
    duration: number;
    startTime: string;
    endTime: string;
  };
  deviceInfo?: DeviceInfo;
}

export interface ReadingHistoryResponse {
  progressList: ReadingProgress[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
}

export interface StatisticsResponse {
  period: string;
  statistics: {
    totalReadingTime: number;
    booksRead: number;
    booksInProgress: number;
    highlightsCount: number;
    bookmarksCount: number;
    readingDays: number;
    dailyAverage: number;
    favoriteGenres: Array<{ genre: string; count: number }>;
  };
  recentActivity: Array<{
    bookId: string;
    title: string;
    lastPosition: LastPosition;
    totalProgress: number;
    lastReadAt: string;
  }>;
}

export interface RecentActivity {
  bookId: string;
  title: string;
  author: string;
  coverImage?: string;
  currentChapter: number;
  totalProgress: number;
  lastReadAt: string;
  lastPosition: LastPosition;
}

export interface AnalyticsResponse {
  timeframe: string;
  dailyData: Array<{ date: string; time: number }>;
  topBooks: Array<{ bookId: string; title: string; time: number }>;
  totalReadingTime: number;
  averageDailyTime: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
}

// Create the API slice
export const readingProgressApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Get reading progress for a book
    getReadingProgress: builder.query<
      ApiResponse<ReadingProgress | null>,
      string
    >({
      query: (bookId) => `progress/${bookId}`,
    }),

    // Save reading progress
    saveReadingProgress: builder.mutation<
      ApiResponse<ReadingProgress>,
      {
        bookId: string;
        data: SaveProgressRequest;
      }
    >({
      query: ({ bookId, data }) => ({
        url: `progress/${bookId}`,
        method: "POST",
        body: data,
      }),
    }),

    // Delete reading progress
    deleteReadingProgress: builder.mutation<ApiResponse<void>, string>({
      query: (bookId) => ({
        url: `progress/${bookId}`,
        method: "DELETE",
      }),
    }),

    // Get reading history
    getReadingHistory: builder.query<
      ApiResponse<ReadingHistoryResponse>,
      {
        limit?: number;
        page?: number;
      }
    >({
      query: (params = {}) => ({
        url: "history",
        params: {
          limit: params.limit || 10,
          page: params.page || 1,
        },
      }),
    }),

    getMyReadingProgress: builder.query({
      query: () => "/my-progress",
      transformResponse: (response: {
        success: boolean;
        data: any;
        message: string;
      }) => {
        return response.data;
      },
    }),

    // Get highlights for a book
    getHighlights: builder.query<ApiResponse<Highlight[]>, string>({
      query: (bookId) => `highlights/${bookId}`,
    }),

    // Save highlights
    saveHighlights: builder.mutation<
      ApiResponse<Highlight[]>,
      {
        bookId: string;
        highlights: Highlight[];
      }
    >({
      query: ({ bookId, highlights }) => ({
        url: `highlights/${bookId}`,
        method: "POST",
        body: { highlights },
      }),
    }),

    // NEW: Delete single highlight
    deleteHighlight: builder.mutation<
      ApiResponse<Highlight[]>,
      { bookId: string; highlightId: string }
    >({
      query: ({ bookId, highlightId }) => ({
        url: `highlights-x/${bookId}/${highlightId}`,
        method: "DELETE",
      }),
    }),

    // NEW: Delete multiple highlights
    deleteMultipleHighlights: builder.mutation<
      ApiResponse<Highlight[]>,
      { bookId: string; highlightIds: string[] }
    >({
      query: ({ bookId, highlightIds }) => ({
        url: `highlights-x/${bookId}/delete-multiple`,
        method: "POST",
        body: { highlightIds },
      }),
    }),

    // NEW: Clear all highlights for a book
    clearAllHighlights: builder.mutation<ApiResponse<null>, string>({
      query: (bookId) => ({
        url: `highlights-x/${bookId}`,
        method: "DELETE",
      }),
    }),

    // Get bookmarks for a book
    getBookmarks: builder.query<ApiResponse<BookmarkInterface[]>, string>({
      query: (bookId) => `bookmarks/${bookId}`,
    }),

    // Save bookmarks
    saveBookmarks: builder.mutation<
      ApiResponse<BookmarkInterface[]>,
      {
        bookId: string;
        bookmarks: BookmarkInterface[];
      }
    >({
      query: ({ bookId, bookmarks }) => ({
        url: `bookmarks/${bookId}`,
        method: "POST",
        body: { bookmarks },
      }),
    }),

    // Sync reading data
    syncReadingData: builder.mutation<
      ApiResponse<ReadingProgress>,
      {
        bookId: string;
        data: SyncDataRequest;
      }
    >({
      query: ({ bookId, data }) => ({
        url: `reader-sync/${bookId}`,
        method: "POST",
        body: data,
      }),
    }),

    // Get reading statistics
    getReadingStatistics: builder.query<
      ApiResponse<StatisticsResponse>,
      string | void
    >({
      query: (period = "all") => ({
        url: "statistics",
        params: { period },
      }),
    }),

    // Get recent activity
    getRecentActivity: builder.query<
      ApiResponse<RecentActivity[]>,
      { limit?: number }
    >({
      query: ({ limit = 5 } = {}) => ({
        url: "recent",
        params: { limit },
      }),
    }),

    // Get reading analytics
    getReadingAnalytics: builder.query<
      ApiResponse<AnalyticsResponse>,
      { timeframe?: string }
    >({
      query: ({ timeframe = "week" } = {}) => ({
        url: "analytics",
        params: { timeframe },
      }),
    }),

    // Get reading analytics
    getUserPurchasedBooks: builder.query({
      query: () => `my-purchased-books`,
    }),

    getUserPurchasedBooksDetails: builder.query<
      ApiResponse<BookmarkInterface[]>,
      string
    >({
      query: (bookId) => `my-purchased-books/${bookId}`,
    }),

    // Batch sync
    batchSync: builder.mutation<
      ApiResponse<any[]>,
      {
        updates: Array<{
          bookId: string;
          data: any;
        }>;
      }
    >({
      query: ({ updates }) => ({
        url: "batch-sync",
        method: "POST",
        body: { updates },
      }),
    }),

    // Export reading data
    exportReadingData: builder.mutation<
      ApiResponse<any> | string,
      { format?: string }
    >({
      query: ({ format = "json" } = {}) => ({
        url: "export",
        params: { format },
        responseHandler: (response) => {
          if (format === "csv") {
            return response.text();
          }
          return response.json();
        },
      }),
    }),
  }),
});

// Export hooks
export const {
  useGetReadingProgressQuery,
  useSaveReadingProgressMutation,
  useDeleteReadingProgressMutation,
  useGetReadingHistoryQuery,
  useGetHighlightsQuery,
  useSaveHighlightsMutation,
  useGetBookmarksQuery,
  useSaveBookmarksMutation,
  useSyncReadingDataMutation,
  useGetReadingStatisticsQuery,
  useGetRecentActivityQuery,
  useGetReadingAnalyticsQuery,
  useBatchSyncMutation,
  useExportReadingDataMutation,
  useGetMyReadingProgressQuery,

  useGetUserPurchasedBooksDetailsQuery,
  useGetUserPurchasedBooksQuery,
  useDeleteHighlightMutation,
  useDeleteMultipleHighlightsMutation,
  useClearAllHighlightsMutation,
} = readingProgressApi;
