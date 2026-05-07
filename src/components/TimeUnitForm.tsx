'use client';

import { useState, useEffect } from 'react';
import type { TimeUnit, CreateTimeUnitInput, MediaItem } from '@/lib/types';
import MediaUpload from './MediaUpload';

// UTC ISO (e.g. "2026-05-07T07:00:00.000Z") → datetime-local format in local time
function utcToLocalInput(utcIso: string): string {
  const d = new Date(utcIso);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// Current local time as datetime-local input value
function nowLocalInput(): string {
  return utcToLocalInput(new Date().toISOString());
}

interface TimeUnitFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateTimeUnitInput, files: File[]) => Promise<void>;
  onDeleteMedia?: (mediaId: number) => Promise<void>;
  editingUnit?: TimeUnit | null;
}

export default function TimeUnitForm({
  open,
  onClose,
  onSubmit,
  onDeleteMedia,
  editingUnit,
}: TimeUnitFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [timestamp, setTimestamp] = useState('');
  const [location, setLocation] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [existingMedia, setExistingMedia] = useState<MediaItem[]>([]);
  const [deletingMediaIds, setDeletingMediaIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (editingUnit) {
      setTitle(editingUnit.title);
      setDescription(editingUnit.description || '');
      setTimestamp(utcToLocalInput(editingUnit.timestamp));
      setLocation(editingUnit.location || '');
      setLatitude(editingUnit.latitude?.toString() || '');
      setLongitude(editingUnit.longitude?.toString() || '');
      setExistingMedia(editingUnit.media || []);
    } else {
      setTitle('');
      setDescription('');
      setTimestamp(nowLocalInput());
      setLocation('');
      setLatitude('');
      setLongitude('');
      setExistingMedia([]);
    }
    setFiles([]);
    setDeletingMediaIds(new Set());
    setError('');
  }, [editingUnit, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !timestamp) {
      setError('请填写标题和时间');
      return;
    }

    const iso = new Date(timestamp).toISOString();
    const data: CreateTimeUnitInput = {
      title: title.trim(),
      description: description.trim() || undefined,
      timestamp: iso,
      location: location.trim() || undefined,
      latitude: latitude ? parseFloat(latitude) : undefined,
      longitude: longitude ? parseFloat(longitude) : undefined,
    };

    setUploading(true);
    setError('');
    try {
      await onSubmit(data, files);
      onClose();
    } catch {
      setError('保存失败，请重试');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteExistingMedia = async (mediaId: number) => {
    if (!onDeleteMedia) return;
    setDeletingMediaIds((prev) => new Set(prev).add(mediaId));
    try {
      await onDeleteMedia(mediaId);
      setExistingMedia((prev) => prev.filter((m) => m.id !== mediaId));
    } catch {
      setError('删除媒体失败');
    } finally {
      setDeletingMediaIds((prev) => {
        const next = new Set(prev);
        next.delete(mediaId);
        return next;
      });
    }
  };

  const getMediaLabel = (type: MediaItem['type']) => {
    switch (type) {
      case 'image': return '📷';
      case 'video': return '🎬';
      case 'gif': return '🎞️';
      case 'audio': return '🎵';
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-xl">
          <h2 className="text-lg font-semibold">
            {editingUnit ? '编辑时间元' : '新建时间元'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 text-red-500 text-sm px-3 py-2 rounded-md">{error}</div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">标题 *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none"
              placeholder="这一刻发生了什么？"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">时间 *</label>
            <input
              type="datetime-local"
              value={timestamp}
              onChange={(e) => setTimestamp(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">描述</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none resize-none"
              placeholder="描述这一刻的细节..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">地点</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none"
              placeholder="地点名称"
            />
            <div className="grid grid-cols-2 gap-2 mt-2">
              <input
                type="number"
                step="any"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none"
                placeholder="纬度 (可选)"
              />
              <input
                type="number"
                step="any"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none"
                placeholder="经度 (可选)"
              />
            </div>
          </div>

          {/* Existing media list in edit mode */}
          {editingUnit && existingMedia.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                已有媒体 ({existingMedia.length})
              </label>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {existingMedia.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 bg-gray-50 rounded-lg p-2 pr-3"
                  >
                    <div className="w-12 h-12 flex-shrink-0 rounded-md overflow-hidden bg-gray-200 flex items-center justify-center text-lg">
                      {(item.type === 'image' || item.type === 'gif') ? (
                        <img
                          src={item.filepath}
                          alt={item.filename}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        getMediaLabel(item.type)
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-700 truncate">{item.filename}</p>
                      <p className="text-xs text-gray-400">{item.type}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteExistingMedia(item.id)}
                      disabled={deletingMediaIds.has(item.id)}
                      className="text-red-400 hover:text-red-600 text-xs px-2 py-1 rounded hover:bg-red-50 disabled:opacity-50 transition-colors"
                    >
                      {deletingMediaIds.has(item.id) ? '删除中...' : '删除'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Media upload — always visible */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {editingUnit ? '添加新媒体' : '媒体文件'}
            </label>
            <MediaUpload onFilesSelected={setFiles} uploading={uploading} />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-sm rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="flex-1 px-4 py-2 text-sm rounded-lg bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-50 transition-colors"
            >
              {uploading ? '保存中...' : editingUnit ? '更新' : '创建'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
