/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import {
  Play,
  Eye,
  Calendar,
  Clock,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { useGetAllVideosQuery } from "@/redux/features/live/liveServices";
import { Link } from "react-router-dom";

interface Video {
  _id: string;
  videoId: string;
  title: string;
  status: string;
  duration: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  category: string;
  __v?: number;
}

export default function YouTubeSection() {
  const {
    data: apiResponse,
    isLoading,
    error,
    refetch,
  } = useGetAllVideosQuery();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [isRefreshing, setIsRefreshing] = useState(false);

  console.log(hoveredId)


  // Transform API data to match our UI needs with safe defaults
  const videos: Video[] = (apiResponse?.live || []).map((video: any) => ({
    ...video,
    category: video.category || "Uncategorized", // Provide default value if missing
  }));

  // If you want to use useEffect, here's the corrected version:
  useEffect(() => {
    // Use the videos array if needed in side effects
    console.log("Videos loaded:", videos.length);
  }, [videos]); // Or use [apiResponse?.live] if you prefer

  // Extract unique categories from API data with fallback
  const apiCategories = Array.from(
    new Set(
      videos
        .map((v) => v.category || "Uncategorized") // Ensure category exists
        .filter(Boolean)
    )
  );

  const categories = ["All", ...apiCategories]; // Add fallback categories

  // Filter videos based on active category and status
  const filteredVideos = videos.filter((video) => {
    // Filter by category
    if (activeCategory !== "All" && video.category !== activeCategory) {
      return false;
    }
    // Only show active videos by default
    return video.status === "active";
  });

  // Handle refresh
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refetch();
    } catch (error) {
      console.error("Error refreshing videos:", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const formatViews = (views: number) => {
    if (views >= 1000000) {
      return (views / 1000000).toFixed(1) + "M";
    }
    if (views >= 1000) {
      return (views / 1000).toFixed(1) + "K";
    }
    return views.toString();
  };

  // Calculate views based on creation date (simulated for demo)
  const getSimulatedViews = (createdAt: string) => {
    const date = new Date(createdAt);
    const now = new Date();
    const daysSinceCreation = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
    );

    // More views for older videos
    if (daysSinceCreation > 30)
      return 45000 + Math.floor(Math.random() * 20000);
    if (daysSinceCreation > 7) return 15000 + Math.floor(Math.random() * 15000);
    return 5000 + Math.floor(Math.random() * 10000);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return "Today";
    if (days === 1) return "Yesterday";
    if (days < 7) return `${days} days ago`;
    if (days < 30)
      return `${Math.floor(days / 7)} week${Math.floor(days / 7) > 1 ? "s" : ""
        } ago`;
    if (days < 365)
      return `${Math.floor(days / 30)} month${Math.floor(days / 30) > 1 ? "s" : ""
        } ago`;
    return `${Math.floor(days / 365)} year${Math.floor(days / 365) > 1 ? "s" : ""
      } ago`;
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      Parenting: "bg-blue-500/10 text-blue-400 border-blue-500/20",
      Marriage: "bg-purple-500/10 text-purple-400 border-purple-500/20",
      Kids: "bg-green-500/10 text-green-400 border-green-500/20",
      Children: "bg-green-500/10 text-green-400 border-green-500/20",
      Youth: "bg-pink-500/10 text-pink-400 border-pink-500/20",
      Devotional: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
      Family: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
      "Biblical Studies": "bg-red-500/10 text-red-400 border-red-500/20",
      "Christian Living": "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
    };
    return (
      colors[category as keyof typeof colors] ||
      "bg-gray-500/10 text-gray-400 border-gray-500/20"
    );
  };

  // Loading state
  if (isLoading) {
    return (
      <section
        id="videos"
        className="py-20 md:py-28 bg-gradient-to-b from-gray-900 to-gray-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto"></div>
          <p className="text-white mt-4">Loading videos...</p>
        </div>
      </section>
    );
  }

  // Error state
  if (error) {
    return (
      <section
        id="videos"
        className="py-20 md:py-28 bg-gradient-to-b from-gray-900 to-gray-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="p-8 bg-red-500/10 border border-red-500/30 rounded-2xl mb-6">
            <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">
              Error Loading Videos
            </h2>
            <p className="text-gray-300 mb-6">
              Failed to load videos. Please try again.
            </p>
            <button
              onClick={handleRefresh}
              className="px-6 py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-gray-900 font-semibold rounded-lg"
            >
              Retry
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="videos"
      className="py-20 md:py-28 bg-gradient-to-b from-gray-900 to-gray-800"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12 md:mb-16">
          <div className="flex items-center justify-center gap-4 mb-6">
            <span className="inline-flex items-center px-4 py-2 rounded-full bg-yellow-500/10 text-yellow-400 text-sm font-semibold">
              <Play className="w-4 h-4 mr-2" />
              Watch & Learn
            </span>

            {/* Refresh Button */}
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center px-3 py-2 rounded-full bg-gray-800/50 text-gray-400 hover:text-white hover:bg-gray-800/70 transition-colors"
              title="Refresh videos"
            >
              <RefreshCw
                className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`}
              />
            </button>
          </div>

          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Faith-Based <span className="text-yellow-400">Video Library</span>
          </h2>
          <p className="text-gray-300 text-lg max-w-2xl mx-auto">
            Discover inspiring videos on Christian parenting, marriage, biblical
            stories, and spiritual growth for the whole family.
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-2 md:gap-3 mb-8 md:mb-12">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-4 py-2 rounded-[10px] text-sm font-medium transition-all duration-300 ${activeCategory === category
                  ? "bg-yellow-500 text-gray-900 shadow-lg shadow-yellow-500/25"
                  : "bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white border border-transparent hover:border-white/10"
                }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Videos Grid */}
        {filteredVideos.length === 0 ? (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-gray-800 to-gray-900 mb-6">
              <Play className="w-10 h-10 text-gray-600" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">
              No videos found
            </h3>
            <p className="text-gray-400 mb-6">
              {activeCategory === "All"
                ? "No active videos available at the moment."
                : `No videos found in "${activeCategory}" category.`}
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setActiveCategory("All")}
                className="px-4 py-2 bg-yellow-500 text-gray-900 rounded-lg hover:bg-yellow-600"
              >
                Show All Categories
              </button>
              <button
                onClick={handleRefresh}
                className="px-4 py-2 border border-gray-700 text-gray-400 rounded-lg hover:text-white hover:border-gray-600"
              >
                Refresh
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {filteredVideos.map((video) => {
              const views = getSimulatedViews(video.createdAt);

              return (
                <div
                  key={video._id}
                  onMouseEnter={() => setHoveredId(video._id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className="group cursor-pointer transform transition-all duration-500 hover:-translate-y-2"
                >
                  {/* Video Card */}
                  <div className="bg-gradient-to-b from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl overflow-hidden border border-gray-700/50 hover:border-yellow-400/50 transition-all duration-500 shadow-xl hover:shadow-2xl hover:shadow-yellow-500/10 relative">
                    {/* Shine effect on hover */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 z-10" />

                    {/* Video Thumbnail Container */}
                    <div className="relative w-full aspect-video overflow-hidden rounded-t-2xl">
                      {/* YouTube Embed */}
                      <iframe
                        width="100%"
                        height="100%"
                        src={`https://www.youtube.com/embed/${video.videoId}?rel=0&modestbranding=1&showinfo=0`}
                        title={video.title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full group-hover:scale-105 transition-transform duration-500"
                      />

                      {/* Play Button Overlay */}

                      {/* Video Duration */}
                      {video.duration && (
                        <div className="absolute bottom-3 right-3 bg-gray-900/90 text-white px-2 py-1 rounded-lg text-xs font-semibold flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {video.duration}
                        </div>
                      )}

                      {/* Category Tag */}
                      {video.category && (
                        <div
                          className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold border backdrop-blur-sm ${getCategoryColor(
                            video.category
                          )}`}
                        >
                          {video.category}
                        </div>
                      )}

                      {/* Status Badge */}
                      <div
                        className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold border backdrop-blur-sm ${video.status === "active"
                            ? "bg-green-500/10 text-green-400 border-green-500/20"
                            : "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"
                          }`}
                      >
                        {video.status === "active" ? "Active" : "Pending"}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-5 md:p-6 space-y-4 relative z-20">
                      {/* Title */}
                      <h3 className="font-bold text-lg md:text-xl text-white line-clamp-2 group-hover:text-yellow-400 transition-colors duration-300">
                        {video.title}
                      </h3>

                      {/* Description */}
                      <p className="text-gray-300 text-sm md:text-base line-clamp-3">
                        {video.description}
                      </p>

                      {/* Stats */}
                      <div className="flex items-center justify-between pt-4 border-t border-gray-700/50">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm text-gray-400">
                          <span className="flex items-center gap-1">
                            <Eye className="w-4 h-4" />
                            {formatViews(views)} views
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {formatDate(video.createdAt)}
                          </span>
                        </div>

                        {/* Watch Now Button */}
                        <a
                          href={`https://www.youtube.com/watch?v=${video.videoId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-1.5 bg-yellow-500 hover:bg-yellow-400 text-gray-900 text-sm font-semibold rounded-[5px] transition-all duration-300 transform group-hover:scale-105 flex items-center gap-2"
                        >
                          <Play className="w-3 h-3" />
                          Watch
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Show active video count */}
        {filteredVideos.length > 0 && (
          <div className="mt-6 text-center text-gray-400 text-sm">
            Showing {filteredVideos.length} of{" "}
            {videos.filter((v) => v.status === "active").length} active videos
            {activeCategory !== "All" && ` in ${activeCategory}`}
          </div>
        )}

        {/* CTA Section */}
        <div className="mt-16 text-center relative">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-full max-w-2xl h-px bg-gradient-to-r from-transparent via-yellow-400/20 to-transparent"></div>
          </div>

          <div className="relative bg-gradient-to-b from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl p-8 md:p-10 border border-gray-700/50 max-w-3xl mx-auto">

            <h3 className="text-2xl md:text-3xl font-bold text-white mb-3">
              Join Our Growing Community
            </h3>

            <p className="text-gray-300 mb-6 max-w-xl mx-auto">
              Subscribe to our YouTube channel for weekly videos that inspire
              and equip families in their faith journey.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="px-8 py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-semibold rounded-[10px] transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-red-500/30 flex items-center justify-center gap-2"
              >
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
                Subscribe Now
              </a>

              <Link to="/watch-videos">
                <button className="px-8 py-3 border-2 border-yellow-500 hover:border-yellow-400 text-yellow-400 hover:text-yellow-300 font-semibold rounded-[10px] transition-all duration-300 hover:bg-yellow-500/10 flex items-center justify-center gap-2">
                  View All Videos
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M14 5l7 7m0 0l-7 7m7-7H3"
                    />
                  </svg>
                </button>
              </Link>
            </div>

            <p className="text-gray-400 text-sm mt-6">
              {videos.length * 1000}+ families already growing with us
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
