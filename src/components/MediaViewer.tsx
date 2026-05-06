'use client';

import { useEffect, useCallback } from 'react';
import type { MediaItem } from '@/lib/types';

interface MediaViewerProps {
  media: MediaItem[];
  currentIndex: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export default function MediaViewer({
  media,
  currentIndex,
  onClose,
  onPrev,
  onNext,
}: MediaViewerProps) {
  const item = media[currentIndex];

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    },
    [onClose, onPrev, onNext]
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [handleKeyDown]);

  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center" onClick={onClose}>
      <button
        className="absolute top-4 right-4 text-white text-3xl hover:text-gray-300 z-10 w-10 h-10 flex items-center justify-center"
        onClick={onClose}
      >
        ✕
      </button>

      {media.length > 1 && (
        <>
          <button
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white text-4xl hover:text-gray-300 z-10 w-12 h-12 flex items-center justify-center rounded-full bg-black/30"
            onClick={(e) => { e.stopPropagation(); onPrev(); }}
          >
            ‹
          </button>
          <button
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white text-4xl hover:text-gray-300 z-10 w-12 h-12 flex items-center justify-center rounded-full bg-black/30"
            onClick={(e) => { e.stopPropagation(); onNext(); }}
          >
            ›
          </button>
        </>
      )}

      <div className="max-w-[90vw] max-h-[90vh] flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
        {(item.type === 'image' || item.type === 'gif') && (
          <img
            src={item.filepath}
            alt={item.filename}
            className="max-w-full max-h-[85vh] object-contain rounded-lg"
          />
        )}
        {item.type === 'video' && (
          <video
            src={item.filepath}
            controls
            autoPlay
            className="max-w-full max-h-[85vh] rounded-lg"
          />
        )}
        {item.type === 'audio' && (
          <div className="bg-gray-800 p-8 rounded-lg">
            <div className="text-white text-6xl mb-4 text-center">🎵</div>
            <audio src={item.filepath} controls autoPlay className="min-w-[320px]" />
          </div>
        )}
        <p className="text-white text-sm mt-3">{item.filename}</p>
        <p className="text-gray-400 text-xs mt-1">
          {currentIndex + 1} / {media.length}
        </p>
      </div>
    </div>
  );
}
