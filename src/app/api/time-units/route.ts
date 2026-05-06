import { NextRequest, NextResponse } from 'next/server';
import { getAllTimeUnits, createTimeUnit } from '@/lib/db';
import type { CreateTimeUnitInput } from '@/lib/types';

export async function GET() {
  try {
    const timeUnits = getAllTimeUnits();
    return NextResponse.json(timeUnits);
  } catch (error) {
    console.error('GET /api/time-units error:', error);
    return NextResponse.json({ error: '获取时间元列表失败' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: CreateTimeUnitInput = await request.json();
    if (!body.title || !body.timestamp) {
      return NextResponse.json({ error: '标题和时间戳为必填项' }, { status: 400 });
    }
    const timeUnit = createTimeUnit(body);
    return NextResponse.json(timeUnit, { status: 201 });
  } catch (error) {
    console.error('POST /api/time-units error:', error);
    return NextResponse.json({ error: '创建时间元失败' }, { status: 500 });
  }
}
