
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useRef } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  ArrowLeft,
  Settings,
  X,
} from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import { useGetBookAudioQuery } from "./redux/features/ebooksApi/ebookApi";
import { useGetUserQuery } from "./redux/api/apiSlice";

export default function EbookReaderPagePdfVoice() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: userData } = useGetUserQuery();
  const user = userData?.user;

  const {
    data: bookData,
    isLoading,
    error,
  } =  useGetBookAudioQuery(id || "", {
    skip: !id,
    refetchOnMountOrArgChange: true,
  });


  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showSpeedModal, setShowSpeedModal] = useState(false);

  const book = bookData?.data;

  // Load saved progress from localStorage
  useEffect(() => {
    if (!id) return;
    const savedTime = localStorage.getItem(`audiobook_progress_${id}`);
    if (savedTime && audioRef.current) {
      const time = parseFloat(savedTime);
      if (!isNaN(time) && time > 0) {
        audioRef.current.currentTime = time;
        setCurrentTime(time);
      }
    }
  }, [id, book]);

  // Save progress periodically and on unmount
  useEffect(() => {
    if (!id || !audioRef.current) return;

    const saveProgress = () => {
      if (audioRef.current) {
        const time = audioRef.current.currentTime;
        localStorage.setItem(`audiobook_progress_${id}`, time.toString());
      }
    };

    const interval = setInterval(saveProgress, 5000); // every 5 seconds
    window.addEventListener("beforeunload", saveProgress);

    return () => {
      clearInterval(interval);
      window.removeEventListener("beforeunload", saveProgress);
      saveProgress(); // final save
    };
  }, [id]);

  // Update currentTime from audio element
  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const togglePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setVolume(vol);
    if (audioRef.current) {
      audioRef.current.volume = vol;
    }
    if (vol === 0) setIsMuted(true);
    else if (isMuted) setIsMuted(false);
  };

  const toggleMute = () => {
    if (audioRef.current) {
      if (isMuted) {
        audioRef.current.volume = volume;
        setIsMuted(false);
      } else {
        audioRef.current.volume = 0;
        setIsMuted(true);
      }
    }
  };

  const handleSpeedChange = (rate: number) => {
    setPlaybackRate(rate);
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
    setShowSpeedModal(false);
  };

  const skipForward = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.min(
        audioRef.current.currentTime + 30,
        duration
      );
    }
  };

  const skipBackward = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.max(
        audioRef.current.currentTime - 30,
        0
      );
    }
  };

  const formatTime = (time: number) => {
    const hours = Math.floor(time / 3600);
    const minutes = Math.floor((time % 3600) / 60);
    const seconds = Math.floor(time % 60);
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, "0")}:${seconds
        .toString()
        .padStart(2, "0")}`;
    }
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto"></div>
          <p className="text-gray-400 mt-4">Loading audiobook...</p>
        </div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-400 mb-4 text-xl">Error loading audiobook</div>
          <p className="text-gray-400 mb-6">Please try again later</p>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-yellow-400 hover:text-yellow-300"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Library
          </button>
        </div>
      </div>
    );
  }

  // Check if audio is available
  if (!book.audio || !book.audio.url) {
    return (
      <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center">
        <div className="text-center">
          <div className="text-yellow-400 mb-4 text-xl">No audio available</div>
          <p className="text-gray-400 mb-6">This book does not have an audio version.</p>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-yellow-400 hover:text-yellow-300"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Library
          </button>
        </div>
      </div>
    );
  }

  const audioUrl = book.audio.url;
  const coverImage = book.image?.url || "https://via.placeholder.com/400x400?text=No+Cover";
  const title = book.name || book.title;
  const author = book.author;

  return (
    <div className="min-h-screen bg-[#1b2e39] text-white">
      {/* Hidden audio element */}
      <audio
        ref={audioRef}
        src={audioUrl}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={() => setIsPlaying(false)}
        autoPlay={false}
        preload="metadata"
      />

      {/* Top Navigation */}
      <nav className="sticky top-0 z-40 bg-[#1b2e39]/95 backdrop-blur-xl border-b border-gray-700/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate(-1)}
                className="p-2 rounded-full hover:bg-white/10 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="hidden sm:block">
                <h1 className="font-bold text-sm truncate max-w-xs">{title}</h1>
                <p className="text-xs text-gray-400">by {author}</p>
              </div>
            </div>
            {user && (
              <div className="text-xs text-gray-400">
                {user.email}
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Main Player Content */}
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] px-4 py-8">
        <div className="max-w-md w-full space-y-8">
          {/* Book Cover */}
          <div className="flex justify-center">
            <div className="w-64 h-64 overflow-hidden">
              <img
                src={coverImage}
                alt={title}
                className="w-full h-full object-contain !rounded-2xl"
              />
            </div>
          </div>

          {/* Title & Author */}
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold">{title}</h2>
            <p className="text-gray-400">{author}</p>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <input
              type="range"
              min="0"
              max={duration || 0}
              value={currentTime}
              onChange={handleSeek}
              className="w-full h-2 bg-gray-700 rounded-full appearance-none cursor-pointer accent-yellow-500"
              style={{
                background: `linear-gradient(to right, #fbbf24 0%, #fbbf24 ${
                  (currentTime / (duration || 1)) * 100
                }%, #374151 ${(currentTime / (duration || 1)) * 100}%, #374151 100%)`,
              }}
            />
            <div className="flex justify-between text-xs text-gray-400">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Playback Controls */}
          <div className="flex items-center justify-center gap-6">
            <button
              onClick={skipBackward}
              className="p-3 rounded-full hover:bg-white/10 transition-colors"
              title="Skip backward 30 seconds"
            >
              <SkipBack className="w-6 h-6" />
            </button>

            <button
              onClick={togglePlayPause}
              className="p-5 rounded-full bg-yellow-500 hover:bg-yellow-400 text-gray-900 transition-all transform hover:scale-105 shadow-lg"
            >
              {isPlaying ? (
                <Pause className="w-8 h-8" />
              ) : (
                <Play className="w-8 h-8 ml-0.5" />
              )}
            </button>

            <button
              onClick={skipForward}
              className="p-3 rounded-full hover:bg-white/10 transition-colors"
              title="Skip forward 30 seconds"
            >
              <SkipForward className="w-6 h-6" />
            </button>
          </div>

          {/* Additional Controls */}
          <div className="flex items-center justify-center gap-4 pt-4">
            {/* Volume Control */}
            <div className="flex items-center gap-2">
              <button
                onClick={toggleMute}
                className="p-2 rounded-full hover:bg-white/10 transition-colors"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-5 h-5 text-gray-400" />
                ) : (
                  <Volume2 className="w-5 h-5 text-gray-400" />
                )}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-24 h-1 bg-gray-700 rounded-full appearance-none cursor-pointer accent-yellow-500"
              />
            </div>

            {/* Speed Control */}
            <button
              onClick={() => setShowSpeedModal(!showSpeedModal)}
              className="flex items-center gap-1 px-3 py-1.5 bg-gray-800/50 hover:bg-gray-700/50 rounded-full text-sm transition-colors"
            >
              <Settings className="w-4 h-4" />
              <span>{playbackRate}x</span>
            </button>
          </div>

          {/* Speed Selection Modal */}
          {showSpeedModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                onClick={() => setShowSpeedModal(false)}
              />
              <div className="relative bg-[#13242e] rounded-2xl p-6 w-full max-w-xs border border-gray-700">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold">Playback Speed</h3>
                  <button
                    onClick={() => setShowSpeedModal(false)}
                    className="p-1 rounded-full hover:bg-white/10"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="space-y-2">
                  {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                    <button
                      key={rate}
                      onClick={() => handleSpeedChange(rate)}
                      className={`w-full py-2 rounded-full transition-colors ${
                        playbackRate === rate
                          ? "bg-yellow-500 text-gray-900"
                          : "hover:bg-white/10"
                      }`}
                    >
                      {rate}x
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}




