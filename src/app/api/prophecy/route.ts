import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY || '');

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { goals } = await request.json();

  if (!goals || !Array.isArray(goals) || goals.length !== 5) {
    return NextResponse.json({ error: 'Invalid goals data' }, { status: 400 });
  }

  if (!process.env.GOOGLE_AI_API_KEY) {
    return NextResponse.json({ error: 'API key not configured' }, { status: 500 });
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-001' });

    const prompt = `You are a wise, warm oracle who believes deeply in human potential. A person has chosen these 5 goals for 2026:

${goals.map((goal: string, index: number) => `${index + 1}. ${goal}`).join('\n')}

Write a personalized prophecy for their 2026 transformation. The prophecy should:

- Be 2-3 paragraphs long
- Weave their specific goals into a narrative about their transformation
- Have a warm, wise, slightly mystical tone—like a kind oracle who believes in them
- Reference their specific goals naturally (don't just list them)
- End with something memorable and shareable
- Avoid generic motivational fluff—make it personal and specific to their chosen goals

Write the prophecy now:`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const prophecy = response.text();

    if (!prophecy || prophecy.trim().length === 0) {
      throw new Error('Empty response from AI model');
    }

    return NextResponse.json({ prophecy });
  } catch (error: any) {
    console.error('Prophet API error:', error);
    
    // Handle rate limiting
    if (error.message?.includes('rate limit') || error.message?.includes('429')) {
      return NextResponse.json(
        { error: 'The oracle is busy. Please try again in a moment.' },
        { status: 429 }
      );
    }

    // Handle API key errors
    if (error.message?.includes('API_KEY') || error.message?.includes('401')) {
      return NextResponse.json(
        { error: 'API configuration error' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to generate prophecy. Please try again.', details: error.message },
      { status: 500 }
    );
  }
}

