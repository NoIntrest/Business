'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/store/useCartStore';
import { useAppStore } from '@/store/useAppStore';
import toast from 'react-hot-toast';
import { LogOut, RefreshCw, ShoppingBag, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();
  const router = useRouter();
  const { clearCart, addItem } = useCartStore();
  const { mode } = useAppStore();
  const isMidnight = mode === 'midnight';

  useEffect(() => {
    const fetchProfileData = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
        return;
      }
      setUser(session.user);

      // Fetch user's orders (LIMIT 5)
      const { data: userOrders, error } = await supabase
        .from('orders')
        .select(`
          *,
          items:order_items(*)
        `)
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (!error && userOrders) {
        setOrders(userOrders);
      }
      setIsLoading(false);
    };

    fetchProfileData();
  }, [router, supabase]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success('Logged out successfully');
    router.push('/');
    router.refresh();
  };

  const handleReorder = (orderItems: any[]) => {
    clearCart();
    orderItems.forEach(item => {
      // Re-add each item. Note: we might not have the full item details like image, but ID and quantity is enough for cart.
      addItem({
        menu_item_id: item.menu_item_id,
        name: item.item_name,
        hostel_price: Number(item.unit_price),
        midnight_price: Number(item.unit_price),
        image_url: null,
        quantity: item.quantity,
      });
    });
    toast.success('Items added to cart!');
    router.push('/checkout');
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin text-gray-500" size={40} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 space-y-8 animate-in fade-in zoom-in duration-500">
      <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-900 border dark:border-gray-800 p-6 rounded-3xl">
        <div>
          <h1 className="text-2xl font-black">My Profile</h1>
          <p className="opacity-70">{user?.email}</p>
        </div>
        <button 
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 rounded-xl font-bold transition-colors"
        >
          <LogOut size={18} />
          <span className="hidden sm:inline">Log Out</span>
        </button>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <ShoppingBag size={24} className={isMidnight ? 'text-rose-500' : 'text-yellow-500'} />
          Recent Orders
        </h2>

        {orders.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 dark:bg-gray-900 border dark:border-gray-800 rounded-3xl">
            <p className="opacity-70 mb-4">You haven't placed any orders yet.</p>
            <Link href="/" className={`px-6 py-2 rounded-xl font-bold ${isMidnight ? 'bg-rose-500 text-white' : 'bg-yellow-500 text-black'}`}>
              Browse Menu
            </Link>
          </div>
        ) : (
          <div className="grid gap-6">
            {orders.map((order) => (
              <div key={order.id} className="bg-gray-50 dark:bg-gray-900 border dark:border-gray-800 p-6 rounded-3xl space-y-4">
                <div className="flex flex-wrap justify-between items-start gap-4 border-b dark:border-gray-800 pb-4">
                  <div>
                    <Link href={`/order/${order.order_number}`} className="text-lg font-black hover:underline">
                      #{order.order_number}
                    </Link>
                    <p className="text-sm opacity-70">
                      {new Date(order.created_at).toLocaleDateString()} at {new Date(order.created_at).toLocaleTimeString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 bg-gray-200 dark:bg-gray-800 text-sm font-bold uppercase rounded-full">
                      {order.status}
                    </span>
                    <span className="font-black text-lg">₹{order.total_amount}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  {order.items.map((item: any) => (
                    <div key={item.id} className="flex justify-between text-sm opacity-80">
                      <span>{item.quantity} x {item.item_name}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    onClick={() => handleReorder(order.items)}
                    className={`flex items-center gap-2 px-5 py-2 rounded-xl font-bold transition-transform active:scale-95
                      ${isMidnight ? 'bg-rose-500 text-white' : 'bg-yellow-500 text-black'}
                    `}
                  >
                    <RefreshCw size={18} />
                    Reorder Items
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
