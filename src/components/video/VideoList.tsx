import React, { useState } from 'react';
import VideoCard from './VideoCard';
import BulkActions from './BulkActions';
import { Video } from '@/redux/features/live/liveServices';

interface VideoListProps {
  videos: Video[];
  loading: boolean;
  onEdit: (video: Video) => void;
  onDelete: (id: string) => void;
  onBulkDelete: (ids: string[]) => void;
}

const VideoList: React.FC<VideoListProps> = ({
  videos,
  loading,
  onEdit,
  onDelete,
  onBulkDelete,
}) => {
  const [selectedVideos, setSelectedVideos] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);

  const handleSelectVideo = (id: string) => {
    setSelectedVideos(prev =>
      prev.includes(id)
        ? prev.filter(videoId => videoId !== id)
        : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedVideos([]);
    } else {
      setSelectedVideos(videos.map(video => video._id));
    }
    setSelectAll(!selectAll);
  };

  const handleBulkDelete = () => {
    if (selectedVideos.length > 0) {
      onBulkDelete(selectedVideos);
      setSelectedVideos([]);
      setSelectAll(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-6xl mb-4">📹</div>
        <h3 className="text-gray-500 text-lg font-medium">No videos found</h3>
        <p className="text-gray-400 mt-2">Add your first video to get started</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <BulkActions
        selectedCount={selectedVideos.length}
        totalCount={videos.length}
        onSelectAll={handleSelectAll}
        onBulkDelete={handleBulkDelete}
        selectAll={selectAll}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {videos.map(video => (
          <VideoCard
            key={video._id}
            video={video}
            isSelected={selectedVideos.includes(video._id)}
            onSelect={() => handleSelectVideo(video._id)}
            onEdit={() => onEdit(video)}
            onDelete={() => onDelete(video._id)}
          />
        ))}
      </div>
    </div>
  );
};

export default VideoList;