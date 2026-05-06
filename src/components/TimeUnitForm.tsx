'use client';

import { useState, useEffect } from 'react';
import type { TimeUnit, CreateTimeUnitInput } from '@/lib/types';
import MediaUpload from './MediaUpload';

interface TimeUnitFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateTimeUnitInput, files: File[]) => Promise<void>;
  editingUnit?: TimeUnit | null;
}

export default function TimeUnitForm({ open, onClose, onSubmit, editingUnit }: TimeUnitFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [timestamp, setTimestamp] = useState('');
  const [location, setLocation] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingUnit) {
      setTitle(editingUnit.title);
      setDescription(editingUnit.description || '');
      setTimestamp(editingUnit.timestamp.slice(0, 16));
      setLocation(editingUnit.location || '');
      setLatitude(editingUnit.latitude?.toString() || '');
      setLongitude(editingUnit.longitude?.toString() || '');
    } else {
      setTitle('');
      setDescription('');
      setTimestamp(new Date().toISOString().slice(0, 16));
      setLocation('');
      setLatitude('');
      setLongitude('');
    }
    setFiles([]);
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

          {!editingUnit && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">媒体文件</label>
              <MediaUpload onFilesSelected={setFiles} uploading={uploading} />
            </div>
          )}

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
