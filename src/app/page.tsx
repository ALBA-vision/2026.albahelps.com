import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import Link from 'next/link';

export default async function Home() {
  const session = await getServerSession(authOptions);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">
      <div className="text-center px-4">
        <h1 className="text-5xl font-bold text-white mb-4">
          2026
        </h1>
        <p className="text-2xl text-slate-300 mb-2">
          The Year I Finally...
        </p>
        <p className="text-slate-400 mb-8 max-w-md mx-auto">
          Vote for the 5 goals that matter most. Help us build the AI coach that helps you achieve them.
        </p>
        
        {session ? (
          <Link
            href="/vote"
            className="inline-block bg-gradient-to-r from-yellow-400 to-orange-500 text-slate-900 font-bold py-4 px-8 rounded-xl text-lg shadow-lg shadow-yellow-400/25 hover:scale-105 transition-transform"
          >
            Place Your Stars ⭐
          </Link>
        ) : (
          <Link
            href="/login"
            className="inline-block bg-white text-slate-900 font-semibold py-4 px-8 rounded-xl text-lg hover:bg-slate-100 transition-colors"
          >
            Get Started
          </Link>
        )}

        {session && (
          <p className="mt-4 text-slate-500 text-sm">
            Signed in as {session.user?.name}
          </p>
        )}
      </div>
    </div>
  );
}

