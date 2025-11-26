import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { pool } from '@/lib/db';

const schema = process.env.DATABASE_SCHEMA || '2026';

// GET - Fetch user's votes
export async function GET() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const result = await pool.query(
    `SELECT goal_id, position FROM "${schema}".votes WHERE user_id = $1 ORDER BY position`,
    [session.user.id]
  );

  return NextResponse.json({ votes: result.rows });
}

// POST - Save a vote
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { goalId, position } = await request.json();

  if (!goalId || !position || position < 1 || position > 5) {
    return NextResponse.json({ error: 'Invalid vote data' }, { status: 400 });
  }

  try {
    // Upsert vote (insert or update if position exists)
    await pool.query(
      `INSERT INTO "${schema}".votes (user_id, goal_id, position)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, position) 
       DO UPDATE SET goal_id = $2`,
      [session.user.id, goalId, position]
    );

    return NextResponse.json({ success: true });
  } catch (error: any) {
    // Handle duplicate goal selection
    if (error.code === '23505' && error.constraint?.includes('goal_id')) {
      return NextResponse.json({ error: 'Goal already selected' }, { status: 400 });
    }
    throw error;
  }
}



