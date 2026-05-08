import React from 'react';
import { Trash2, Edit, CheckSquare, Square } from 'lucide-react';
import { Video } from '@/redux/features/live/liveServices';

interface VideoCardProps {
  video: Video;
  isSelected: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const VideoCard: React.FC<VideoCardProps> = ({
  video,
  isSelected,
  onSelect,
  onEdit,
  onDelete,
}) => {
  const statusColors: Record<string, string> = {
    active: 'bg-green-100 text-green-800',
    inactive: 'bg-gray-100 text-gray-800',
    pending: 'bg-yellow-100 text-yellow-800',
    live: 'bg-red-100 text-red-800',
  };

  return (
    <div
      className={`bg-white rounded-lg shadow-md border ${
        isSelected ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-200'
      } transition-all duration-200 hover:shadow-lg`}
    >
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-3">
            <button
              onClick={onSelect}
              className="focus:outline-none text-gray-400 hover:text-blue-500"
            >
              {isSelected ? (
                <CheckSquare className="w-5 h-5 text-blue-500" />
              ) : (
                <Square className="w-5 h-5" />
              )}
            </button>
            <div
              className={`px-2 py-1 rounded-full text-xs font-medium ${
                statusColors[video.status] || 'bg-gray-100 text-gray-800'
              }`}
            >
              {video.status}
            </div>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={onEdit}
              className="p-1 text-gray-400 hover:text-blue-500 transition-colors"
              title="Edit"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={onDelete}
              className="p-1 text-gray-400 hover:text-red-500 transition-colors"
              title="Delete"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="mb-3">
          <h3 className="font-semibold text-gray-900 truncate">{video.title}</h3>
          <p className="text-sm text-gray-500 mt-1 line-clamp-2">
            {video.description}
          </p>
        </div>

        <div className="flex items-center justify-between text-sm text-gray-500">
          <div className="flex items-center space-x-4">
            <div>
              <span className="font-medium">ID:</span>{' '}
              <code className="text-xs bg-gray-100 px-1 py-0.5 rounded">
                {video.videoId}
              </code>
            </div>
            <div>
              <span className="font-medium">Duration:</span> {video.duration}
            </div>
          </div>
          <div className="text-xs text-gray-400">
            {new Date(video.createdAt).toLocaleDateString()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoCard;