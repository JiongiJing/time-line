import { NextRequest, NextResponse } from 'next/server';
import { getTimeUnitById, updateTimeUnit, deleteTimeUnit } from '@/lib/db';
import type { UpdateTimeUnitInput } from '@/lib/types';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const timeUnit = getTimeUnitById(Number(id));
    if (!timeUnit) {
      return NextResponse.json({ error: '时间元不存在' }, { status: 404 });
    }
    return NextResponse.json(timeUnit);
  } catch (error) {
    console.error('GET /api/time-units/[id] error:', error);
    return NextResponse.json({ error: '获取时间元详情失败' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body: UpdateTimeUnitInput = await request.json();
    const updated = updateTimeUnit(Number(id), body);
    if (!updated) {
      return NextResponse.json({ error: '时间元不存在' }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (error) {
    console.error('PUT /api/time-units/[id] error:', error);
    return NextResponse.json({ error: '更新时间元失败' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const deleted = deleteTimeUnit(Number(id));
    if (!deleted) {
      return NextResponse.json({ error: '时间元不存在' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/time-units/[id] error:', error);
    return NextResponse.json({ error: '删除时间元失败' }, { status: 500 });
  }
}
