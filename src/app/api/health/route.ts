import { NextResponse } from 'next/server';

export const GET = async () => {
  return NextResponse.json(
    {
      status: 'ok',
      service: 'findmypharmacy',
      version: 'v1',
      timestamp: new Date().toISOString()
    },
    { status: 200 }
  );
};
