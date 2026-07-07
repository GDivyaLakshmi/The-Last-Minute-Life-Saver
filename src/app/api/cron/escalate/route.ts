import { NextResponse } from 'next/server';
import { runEscalationSequence } from '@/services/notificationEngine';

/**
 * Endpoint called periodically by Vercel Cron to verify active deadlines,
 * update database tables, and trigger alarms.
 * 
 * Secure authorization is verified via Bearer CRON_SECRET header verification.
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;

  // Enforce CRON_SECRET validation if it is configured in environmental options
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json(
      { error: 'Unauthorized: CRON_SECRET token mismatch' },
      { status: 401 }
    );
  }

  try {
    const results = await runEscalationSequence();
    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      processed_count: results.length,
      changes: results,
    });
  } catch (err: any) {
    console.error('Cron job execute error:', err);
    return NextResponse.json(
      { error: 'Internal Server Error', message: err.message },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  return GET(request);
}
