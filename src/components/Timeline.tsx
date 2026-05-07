'use client';

import { useState, useEffect, useCallback } from 'react';
import type { TimeUnit, CreateTimeUnitInput } from '@/lib/types';
import TimeUnitCard from './TimeUnitCard';
import TimeUnitForm from './TimeUnitForm';

export default function Timeline() {
  const [timeUnits, setTimeUnits] = useState<TimeUnit[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState<TimeUnit | null>(null);

  const fetchTimeUnits = useCallback(async () => {
    try {
      const res = await fetch('/api/time-units');
      if (res.ok) {
        const data = await res.json();
        setTimeUnits(data);
      }
    } catch (err) {
      console.error('获取时间元失败:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTimeUnits();
  }, [fetchTimeUnits]);

  const handleCreate = async (data: CreateTimeUnitInput, files: File[]) => {
    const res = await fetch('/api/time-units', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) throw new Error('创建失败');
    const newUnit = await res.json();

    if (files.length > 0 && newUnit.id) {
      const formData = new FormData();
      files.forEach((f) => formData.append('files', f));
      await fetch(`/api/time-units/${newUnit.id}/media`, {
        method: 'POST',
        body: formData,
      });
    }

    await fetchTimeUnits();
  };

  const handleUpdate = async (data: CreateTimeUnitInput, files: File[]) => {
    if (!editingUnit) return;
    const res = await fetch(`/api/time-units/${editingUnit.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('更新失败');

    if (files.length > 0) {
      const formData = new FormData();
      files.forEach((f) => formData.append('files', f));
      await fetch(`/api/time-units/${editingUnit.id}/media`, {
        method: 'POST',
        body: formData,
      });
    }

    await fetchTimeUnits();
  };

  const handleDeleteMedia = async (mediaId: number) => {
    const res = await fetch(`/api/media/${mediaId}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('删除媒体失败');
    await fetchTimeUnits();
  };

  const handleDelete = async (id: number) => {
    await fetch(`/api/time-units/${id}`, { method: 'DELETE' });
    await fetchTimeUnits();
  };

  const openNewForm = () => {
    setEditingUnit(null);
    setFormOpen(true);
  };

  const openEditForm = (tu: TimeUnit) => {
    setEditingUnit(tu);
    setFormOpen(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">时光线</h1>
          <p className="text-sm text-gray-500 mt-1">
            共 {timeUnits.length} 个时间元
          </p>
        </div>
        <button
          onClick={openNewForm}
          className="px-4 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors shadow-sm"
        >
          + 新建时间元
        </button>
      </div>

      {/* Timeline */}
      {timeUnits.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">📅</div>
          <p className="text-gray-500 mb-4">还没有任何时间元</p>
          <button
            onClick={openNewForm}
            className="px-4 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors"
          >
            创建第一个时间元
          </button>
        </div>
      ) : (
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-[19px] top-0 bottom-0 w-0.5 bg-gray-200" />

          <div className="space-y-6">
            {timeUnits.map((unit) => (
              <div key={unit.id} className="relative flex gap-4">
                {/* Timeline dot */}
                <div className="relative z-10 flex-shrink-0 w-10 h-10 rounded-full bg-blue-500 border-4 border-white shadow flex items-center justify-center text-white text-xs font-bold">
                  {formatDotDate(unit.timestamp)}
                </div>
                <div className="flex-1 min-w-0">
                  <TimeUnitCard
                    timeUnit={unit}
                    onEdit={openEditForm}
                    onDelete={handleDelete}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Form Modal */}
      <TimeUnitForm
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditingUnit(null); }}
        onSubmit={editingUnit ? handleUpdate : handleCreate}
        onDeleteMedia={handleDeleteMedia}
        editingUnit={editingUnit}
      />

      {/* Floating button on mobile */}
      <button
        onClick={openNewForm}
        className="fixed bottom-6 right-6 w-14 h-14 bg-blue-500 text-white rounded-full shadow-lg hover:bg-blue-600 transition-colors flex items-center justify-center text-2xl md:hidden z-30"
      >
        +
      </button>
    </div>
  );
}

function formatDotDate(iso: string): string {
  const d = new Date(iso);
  return d.getDate().toString();
}
