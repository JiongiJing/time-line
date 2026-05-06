import { NextRequest, NextResponse } from 'next/server';
import { deleteMedia } from '@/lib/db';

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const deleted = deleteMedia(Number(id));
    if (!deleted) {
      return NextResponse.json({ error: '媒体项不存在' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/media/[id] error:', error);
    return NextResponse.json({ error: '删除媒体失败' }, { status: 500 });
  }
}
