'use client';

import type { MediaItem } from '@/lib/types';

interface MediaGridProps {
  media: MediaItem[];
  onMediaClick: (item: MediaItem, index: number) => void;
}

export default function MediaGrid({ media, onMediaClick }: MediaGridProps) {
  if (!media || media.length === 0) return null;

  const getThumbnailLabel = (type: MediaItem['type']) => {
    switch (type) {
      case 'image': return '📷';
      case 'video': return '🎬';
      case 'gif': return '🎞️';
      case 'audio': return '🎵';
    }
  };

  return (
    <div className="grid grid-cols-3 gap-1.5 mt-2">
      {media.map((item, index) => (
        <div
          key={item.id}
          className="relative aspect-square rounded-md overflow-hidden cursor-pointer group bg-gray-100 hover:ring-2 hover:ring-blue-400 transition-all"
          onClick={() => onMediaClick(item, index)}
        >
          {item.type === 'image' || item.type === 'gif' ? (
            <img
              src={item.filepath}
              alt={item.filename}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
              loading="lazy"
            />
          ) : item.type === 'video' ? (
            <video
              src={item.filepath}
              className="w-full h-full object-cover"
              muted
              preload="metadata"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-200 text-2xl">
              {getThumbnailLabel(item.type)}
            </div>
          )}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
            <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity text-xs font-medium">
              {getThumbnailLabel(item.type)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
