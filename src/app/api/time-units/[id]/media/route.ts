import { NextRequest, NextResponse } from 'next/server';
import { getTimeUnitById, createMediaItem, getMediaByTimeUnitId } from '@/lib/db';
import type { MediaItem } from '@/lib/types';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

const ALLOWED_TYPES: Record<string, MediaItem['type']> = {
  'image/jpeg': 'image',
  'image/png': 'image',
  'image/webp': 'image',
  'image/gif': 'gif',
  'video/mp4': 'video',
  'video/webm': 'video',
  'audio/mpeg': 'audio',
  'audio/wav': 'audio',
  'audio/ogg': 'audio',
  'audio/webm': 'audio',
};

function getMediaType(mimeType: string): MediaItem['type'] | null {
  return ALLOWED_TYPES[mimeType] || null;
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const timeUnitId = Number(id);
    const timeUnit = getTimeUnitById(timeUnitId);
    if (!timeUnit) {
      return NextResponse.json({ error: '时间元不存在' }, { status: 404 });
    }

    const formData = await request.formData();
    const files = formData.getAll('files') as File[];

    if (!files || files.length === 0) {
      return NextResponse.json({ error: '未上传文件' }, { status: 400 });
    }

    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const existingMedia = getMediaByTimeUnitId(timeUnitId);
    let orderNum = existingMedia.length;

    const uploaded: MediaItem[] = [];

    for (const file of files) {
      const mediaType = getMediaType(file.type);
      if (!mediaType) {
        continue;
      }

      const ext = path.extname(file.name) || '.bin';
      const uniqueName = `${uuidv4()}${ext}`;
      const filePath = path.join(uploadDir, uniqueName);

      const buffer = Buffer.from(await file.arrayBuffer());
      fs.writeFileSync(filePath, buffer);

      const media = createMediaItem(
        timeUnitId,
        mediaType,
        file.name,
        `/uploads/${uniqueName}`,
        orderNum++
      );
      uploaded.push(media);
    }

    return NextResponse.json(uploaded, { status: 201 });
  } catch (error) {
    console.error('POST /api/time-units/[id]/media error:', error);
    return NextResponse.json({ error: '上传媒体失败' }, { status: 500 });
  }
}
