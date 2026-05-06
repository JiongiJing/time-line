'use client';

import { useRef, useState, useCallback } from 'react';

interface MediaUploadProps {
  onFilesSelected: (files: File[]) => void;
  uploading: boolean;
}

export default function MediaUpload({ onFilesSelected, uploading }: MediaUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [previews, setPreviews] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFiles = useCallback(
    (files: FileList | null) => {
      if (!files) return;
      const fileArray = Array.from(files);
      onFilesSelected(fileArray);

      const urls = fileArray.map((f) => URL.createObjectURL(f));
      setPreviews((prev) => [...prev, ...urls]);
    },
    [onFilesSelected]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      processFiles(e.dataTransfer.files);
    },
    [processFiles]
  );

  return (
    <div>
      <div
        className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
          isDragging
            ? 'border-blue-400 bg-blue-50'
            : 'border-gray-300 hover:border-gray-400 bg-gray-50'
        }`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,video/*,audio/*"
          className="hidden"
          onChange={(e) => processFiles(e.target.files)}
        />
        {uploading ? (
          <div className="text-blue-500">
            <div className="animate-spin inline-block w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full mb-2" />
            <p className="text-sm">上传中...</p>
          </div>
        ) : (
          <>
            <p className="text-2xl mb-1">📁</p>
            <p className="text-sm text-gray-600">拖拽文件到此处或点击上传</p>
            <p className="text-xs text-gray-400 mt-1">支持图片、视频、GIF、音频</p>
          </>
        )}
      </div>

      {previews.length > 0 && (
        <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
          {previews.map((url, i) => (
            <div key={i} className="w-16 h-16 rounded-md overflow-hidden flex-shrink-0 bg-gray-100">
              <img src={url} alt="" className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
