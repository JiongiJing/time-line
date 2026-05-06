'use client';

import { useState } from 'react';
import type { TimeUnit, MediaItem } from '@/lib/types';
import MediaGrid from './MediaGrid';
import MediaViewer from './MediaViewer';
import LocationMap from './LocationMap';

interface TimeUnitCardProps {
  timeUnit: TimeUnit;
  onEdit: (tu: TimeUnit) => void;
  onDelete: (id: number) => void;
}

export default function TimeUnitCard({ timeUnit, onEdit, onDelete }: TimeUnitCardProps) {
  const [showMap, setShowMap] = useState(false);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'short',
    });
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  const handleMediaClick = (item: MediaItem, index: number) => {
    setViewerIndex(index);
    setViewerOpen(true);
  };

  const hasLocation = timeUnit.latitude != null && timeUnit.longitude != null;

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900">{timeUnit.title}</h3>
            <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
              <span>{formatDate(timeUnit.timestamp)}</span>
              <span className="text-gray-300">|</span>
              <span>{formatTime(timeUnit.timestamp)}</span>
            </div>
          </div>
          <div className="flex gap-1 ml-2">
            <button
              onClick={() => onEdit(timeUnit)}
              className="px-2.5 py-1 text-xs rounded-md bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors"
            >
              编辑
            </button>
            <button
              onClick={() => {
                if (confirm('确定删除这个时间元吗？相关的媒体文件也会被删除。')) {
                  onDelete(timeUnit.id);
                }
              }}
              className="px-2.5 py-1 text-xs rounded-md bg-red-50 hover:bg-red-100 text-red-500 transition-colors"
            >
              删除
            </button>
          </div>
        </div>

        {/* Description */}
        {timeUnit.description && (
          <p className="text-gray-600 text-sm mb-3 whitespace-pre-wrap">{timeUnit.description}</p>
        )}

        {/* Location */}
        {timeUnit.location && (
          <div className="mb-3">
            <button
              onClick={() => setShowMap(!showMap)}
              className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700"
            >
              <span>📍</span>
              <span>{timeUnit.location}</span>
              {hasLocation && (
                <span className="text-xs text-gray-400 ml-1">
                  {showMap ? '(收起地图)' : '(查看地图)'}
                </span>
              )}
            </button>
            {showMap && hasLocation && (
              <div className="mt-2">
                <LocationMap
                  latitude={timeUnit.latitude!}
                  longitude={timeUnit.longitude!}
                  locationName={timeUnit.location}
                />
              </div>
            )}
          </div>
        )}

        {/* Media Grid */}
        {timeUnit.media && timeUnit.media.length > 0 && (
          <MediaGrid media={timeUnit.media} onMediaClick={handleMediaClick} />
        )}

        {/* Footer */}
        <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-4 text-xs text-gray-400">
          <span>{timeUnit.media?.length || 0} 个媒体</span>
          <span>创建于 {formatDate(timeUnit.created_at)}</span>
        </div>
      </div>

      {/* Media Viewer */}
      {viewerOpen && timeUnit.media && timeUnit.media.length > 0 && (
        <MediaViewer
          media={timeUnit.media}
          currentIndex={viewerIndex}
          onClose={() => setViewerOpen(false)}
          onPrev={() => setViewerIndex((v) => (v - 1 + timeUnit.media!.length) % timeUnit.media!.length)}
          onNext={() => setViewerIndex((v) => (v + 1) % timeUnit.media!.length)}
        />
      )}
    </>
  );
}
