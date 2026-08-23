'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAppStore } from '@/store/useAppStore';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const router = useRouter();
  const supabase = createClient();
  const { mode } = useAppStore();
  const isMidnight = mode === 'midnight';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill all fields');
      return;
    }

    setIsLoading(true);

    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        
        if (!data.session) {
          toast.success(
            'Confirmation email sent! Please check your inbox (and spam folder) to verify your account before logging in.',
            { duration: 8000 }
          );
          setIsSignUp(false);
          setPassword('');
          setIsLoading(false);
          return; // Stop here, don't redirect yet
        } else {
          toast.success('Account created! You are now logged in.');
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        toast.success('Logged in successfully');
      }

      router.push('/profile');
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-20 px-4 animate-in fade-in zoom-in duration-500">
      <div className="bg-gray-50 dark:bg-gray-900 border dark:border-gray-800 p-8 rounded-3xl space-y-6 shadow-sm">
        <div className="text-center">
          <h1 className="text-3xl font-black mb-2">{isSignUp ? 'Create Account' : 'Welcome Back'}</h1>
          <p className="opacity-70">
            {isSignUp ? 'Sign up to track orders and reorder favorites.' : 'Log in to your Hostel Kitchen account.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold mb-2 opacity-80">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border bg-transparent dark:border-gray-700 outline-none focus:border-yellow-500 dark:focus:border-rose-500 transition-colors"
              placeholder="you@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold mb-2 opacity-80">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border bg-transparent dark:border-gray-700 outline-none focus:border-yellow-500 dark:focus:border-rose-500 transition-colors"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-3 rounded-xl font-bold transition-transform active:scale-[0.98] mt-6
              ${isMidnight ? 'bg-rose-600 hover:bg-rose-500 text-white' : 'bg-yellow-500 hover:bg-yellow-400 text-black'}
              ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}
            `}
          >
            {isLoading ? 'Processing...' : (isSignUp ? 'Sign Up' : 'Log In')}
          </button>
        </form>

        <div className="text-center border-t dark:border-gray-800 pt-6">
          <p className="text-sm opacity-70">
            {isSignUp ? 'Already have an account?' : "Don't have an account?"}
            <button 
              onClick={() => setIsSignUp(!isSignUp)}
              className={`ml-2 font-bold hover:underline ${isMidnight ? 'text-rose-500' : 'text-yellow-600'}`}
              type="button"
            >
              {isSignUp ? 'Log in' : 'Sign up'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
