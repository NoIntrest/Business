'use client';

import Link from 'next/link';
import { ShoppingCart, User } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { useCartStore, getCartTotal } from '@/store/useCartStore';
import { useState, useEffect } from 'react';
import { CartDrawer } from './CartDrawer';
import { createClient } from '@/lib/supabase/client';

export default function Navbar() {
  const { mode, settings } = useAppStore();
  const { items } = useCartStore();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Dynamic branding based on mode
  const isMidnight = mode === 'midnight';
  const brandName = isMidnight ? 'MIDNIGHT KITCHEN' : (settings?.restaurant_name || 'HOSTEL KITCHEN');
  const tagline = isMidnight ? (settings?.mk_tagline || 'Late Nights. Big Bites.') : (settings?.hk_tagline || 'Good Food. Great Vibes.');
  
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = getCartTotal(items, mode);

  return (
    <>
      <nav className={`sticky top-0 z-40 w-full backdrop-blur-md border-b transition-colors duration-500
        ${isMidnight ? 'bg-gray-900/80 border-gray-800' : 'bg-white/80 border-gray-200'}
      `}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex flex-col">
            <span className={`font-black text-xl tracking-tighter ${isMidnight ? 'text-rose-500 drop-shadow-[0_0_8px_rgba(244,63,94,0.5)]' : 'text-yellow-600'}`}>
              {brandName}
            </span>
            <span className={`text-[0.65rem] font-medium tracking-wide uppercase ${isMidnight ? 'text-gray-400' : 'text-gray-500'}`}>
              {tagline}
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-4">
            {mode === 'closed' && (
              <span className="hidden sm:inline-block px-3 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-full">
                Currently Closed
              </span>
            )}
            
            <Link 
              href={user ? "/profile" : "/login"}
              className={`p-2 rounded-full transition-colors ${
                isMidnight 
                  ? 'bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-black'
              }`}
            >
              <User size={20} />
            </Link>

            <button
              onClick={() => setIsCartOpen(true)}
              className={`relative flex items-center gap-2 px-3 py-2 rounded-full transition-colors ${
                isMidnight 
                  ? 'bg-gray-800 text-rose-500 hover:bg-gray-700' 
                  : 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100'
              }`}
            >
              <ShoppingCart size={20} />
              <span className="font-semibold text-sm hidden sm:block">
                ₹{totalPrice}
              </span>
              {totalItems > 0 && (
                <span className={`absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white
                  ${isMidnight ? 'bg-rose-500' : 'bg-yellow-500'}
                `}>
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </nav>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}
