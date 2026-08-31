'use client';

import { useState, useEffect } from 'react';
import { useCartStore, getCartTotal } from '@/store/useCartStore';
import { useAppStore } from '@/store/useAppStore';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function CheckoutPage() {
  const { items, clearCart } = useCartStore();
  const { mode } = useAppStore();
  const router = useRouter();
  const supabase = createClient();
  
  const [user, setUser] = useState<any>(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState<'NBH' | 'SBH'>('NBH');
  const [room, setRoom] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'CASH'>('UPI');
  const [isLoading, setIsLoading] = useState(false);

  const isMidnight = mode === 'midnight';
  const total = getCartTotal(items, mode);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        toast.error('Please log in to place an order');
        router.push('/login');
      } else {
        setUser(session.user);
        
        // Load saved details from localStorage
        try {
          const savedStr = localStorage.getItem('checkout_details');
          if (savedStr) {
            const saved = JSON.parse(savedStr);
            if (saved.name) setName(saved.name);
            if (saved.phone) setPhone(saved.phone);
            if (saved.location) setLocation(saved.location);
            if (saved.room) setRoom(saved.room);
          }
        } catch (e) {
          console.error('Failed to parse saved checkout details', e);
        }
      }
      setIsAuthChecking(false);
    });
  }, [router, supabase]);

  if (isAuthChecking) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin" size={32} />
      </div>
    );
  }

  if (!user) return null; // Wait for redirect

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
        <Link href="/" className="text-yellow-600 hover:underline">
          Go back to menu
        </Link>
      </div>
    );
  }

  const isSBHRestricted = () => {
    const now = new Date();
    const istTime = new Date(now.toLocaleString("en-US", {timeZone: "Asia/Kolkata"}));
    const hours = istTime.getHours();
    const minutes = istTime.getMinutes();
    
    // Restricted from 8:30 PM (20:30) until 4:00 AM
    if (hours > 20 || (hours === 20 && minutes >= 30) || hours < 4) {
      return true;
    }
    return false;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'closed') {
      toast.error('We are currently closed.');
      return;
    }
    if (location === 'NBH' && !room.trim()) {
      toast.error('Room number is required for NBH.');
      return;
    }
    if (location === 'SBH' && isSBHRestricted()) {
      toast.error('Sorry, we are not accepting orders to SBH after 8:30 PM.');
      return;
    }
    if (phone.length < 10) {
      toast.error('Please enter a valid phone number.');
      return;
    }

    setIsLoading(true);
    
    // Save details to localStorage for next time
    try {
      localStorage.setItem('checkout_details', JSON.stringify({
        name,
        phone,
        location,
        room
      }));
    } catch (e) {
      console.error('Failed to save checkout details', e);
    }

    try {
      const orderResponse = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: name,
          customer_phone: phone,
          delivery_location: location,
          room_number: location === 'NBH' ? room : null,
          mode,
          payment_method: paymentMethod,
          user_id: user.id,
          items: items.map(item => ({
            menu_item_id: item.menu_item_id,
            quantity: item.quantity,
          }))
        }),
      });

      const orderData = await orderResponse.json();
      
      if (!orderResponse.ok) {
        throw new Error(orderData.error || 'Failed to place order');
      }

      clearCart();
      toast.success('Order placed successfully!');
      router.push(`/order/${orderData.order.order_number}`);

    } catch (error: any) {
      toast.error(error.message || 'Something went wrong. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="flex items-center gap-4">
          <button onClick={() => router.back()} className="p-2 bg-gray-100 dark:bg-gray-800 rounded-full">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-3xl font-black">Checkout</h1>
        </div>

      <div className="grid md:grid-cols-2 gap-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <h2 className="text-xl font-bold border-b pb-2 dark:border-gray-800">Your Details</h2>
            
            <div>
              <label className="block text-sm font-semibold mb-1 opacity-70">Full Name</label>
              <input 
                required 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border bg-transparent dark:border-gray-700 outline-none focus:border-yellow-500 dark:focus:border-rose-500 transition-colors"
                placeholder="John Doe"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold mb-1 opacity-70">Phone Number</label>
              <input 
                required 
                type="tel" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border bg-transparent dark:border-gray-700 outline-none focus:border-yellow-500 dark:focus:border-rose-500 transition-colors"
                placeholder="9876543210"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-bold border-b pb-2 dark:border-gray-800">Delivery Location</h2>
            
            <div className="grid grid-cols-2 gap-4">
              <button 
                type="button"
                onClick={() => setLocation('NBH')}
                className={`py-3 rounded-xl font-bold border-2 transition-colors ${
                  location === 'NBH' 
                    ? (isMidnight ? 'border-rose-500 bg-rose-500/10 text-rose-500' : 'border-yellow-500 bg-yellow-500/10 text-yellow-600')
                    : 'border-transparent bg-gray-100 dark:bg-gray-800 opacity-60'
                }`}
              >
                NBH
              </button>
              <button 
                type="button"
                onClick={() => {
                  if (isSBHRestricted()) {
                    toast.error('Sorry, we are not accepting orders to SBH after 8:30 PM.');
                    setLocation('NBH');
                  } else {
                    setLocation('SBH');
                  }
                }}
                className={`py-3 rounded-xl font-bold border-2 transition-colors ${
                  location === 'SBH' 
                    ? (isMidnight ? 'border-rose-500 bg-rose-500/10 text-rose-500' : 'border-yellow-500 bg-yellow-500/10 text-yellow-600')
                    : 'border-transparent bg-gray-100 dark:bg-gray-800 opacity-60'
                } ${isSBHRestricted() ? 'opacity-30 cursor-not-allowed line-through' : ''}`}
              >
                SBH
              </button>
            </div>

            {location === 'NBH' ? (
              <div className="animate-in fade-in slide-in-from-top-2">
                <label className="block text-sm font-semibold mb-1 opacity-70">Room Number</label>
                <input 
                  required={location === 'NBH'}
                  type="text" 
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border bg-transparent dark:border-gray-700 outline-none focus:border-yellow-500 dark:focus:border-rose-500"
                  placeholder="e.g. 214"
                />
              </div>
            ) : (
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 rounded-xl text-sm font-medium animate-in fade-in slide-in-from-top-2">
                Your order will be delivered outside the SBH hostel. We may contact you when your order is ready.
              </div>
            )}
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-bold border-b pb-2 dark:border-gray-800">Payment Method</h2>
            
            <div className="grid grid-cols-2 gap-4">
              <button 
                type="button"
                onClick={() => setPaymentMethod('UPI')}
                className={`py-3 rounded-xl font-bold border-2 transition-colors flex flex-col items-center justify-center gap-1 ${
                  paymentMethod === 'UPI' 
                    ? (isMidnight ? 'border-rose-500 bg-rose-500/10 text-rose-500' : 'border-yellow-500 bg-yellow-500/10 text-yellow-600')
                    : 'border-transparent bg-gray-100 dark:bg-gray-800 opacity-60'
                }`}
              >
                <span>UPI</span>
                <span className="text-xs font-normal opacity-70">(Pay on Delivery)</span>
              </button>
              <button 
                type="button"
                onClick={() => setPaymentMethod('CASH')}
                className={`py-3 rounded-xl font-bold border-2 transition-colors flex flex-col items-center justify-center gap-1 ${
                  paymentMethod === 'CASH' 
                    ? (isMidnight ? 'border-rose-500 bg-rose-500/10 text-rose-500' : 'border-yellow-500 bg-yellow-500/10 text-yellow-600')
                    : 'border-transparent bg-gray-100 dark:bg-gray-800 opacity-60'
                }`}
              >
                <span>Cash</span>
                <span className="text-xs font-normal opacity-70">(Pay on Delivery)</span>
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className={`w-full py-4 rounded-xl font-black text-lg transition-transform active:scale-[0.98]
              ${isMidnight ? 'bg-rose-600 text-white hover:bg-rose-500' : 'bg-yellow-500 text-black hover:bg-yellow-400'}
              ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}
            `}
          >
            {isLoading ? 'Processing...' : `Place Order (₹${total})`}
          </button>
        </form>

        {/* Order Summary */}
        <div className="bg-gray-50 dark:bg-gray-900 border dark:border-gray-800 p-6 rounded-3xl h-fit">
          <h2 className="text-xl font-bold mb-4">Order Summary</h2>
          <div className="space-y-3 mb-6">
            {items.map(item => {
              const price = isMidnight ? item.midnight_price : item.hostel_price;
              return (
                <div key={item.menu_item_id} className="flex justify-between text-sm">
                  <span>{item.quantity} x {item.name}</span>
                  <span className="font-semibold">₹{price * item.quantity}</span>
                </div>
              );
            })}
          </div>
          <div className="border-t dark:border-gray-800 pt-4 flex justify-between items-end">
            <span className="font-semibold">Total</span>
            <span className={`text-3xl font-black ${isMidnight ? 'text-rose-500' : 'text-yellow-600'}`}>₹{total}</span>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
