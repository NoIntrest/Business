'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { CheckCircle, Clock, ChefHat, Bike, PackageCheck, X } from 'lucide-react';
import Link from 'next/link';

export default function OrderTrackerClient({ initialOrder }: { initialOrder: any }) {
  const [order, setOrder] = useState(initialOrder);
  const supabase = createClient();
  const isMidnight = order.mode === 'midnight';

  useEffect(() => {
    // Subscribe to real-time changes for this specific order
    const channel = supabase
      .channel(`order-${order.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${order.id}`,
        },
        (payload) => {
          setOrder((prev: any) => ({ ...prev, ...payload.new }));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [order.id, supabase]);

  const getStatusDisplay = () => {
    switch (order.status) {
      case 'pending': return { icon: Clock, title: 'Order Received', desc: 'Waiting for kitchen to accept...', color: 'text-yellow-500', bg: 'bg-yellow-500/20' };
      case 'accepted': return { icon: ChefHat, title: 'Order Accepted', desc: 'The kitchen has accepted your order.', color: 'text-blue-500', bg: 'bg-blue-500/20' };
      case 'preparing': return { icon: ChefHat, title: 'Preparing Food', desc: 'Your food is being prepared.', color: 'text-orange-500', bg: 'bg-orange-500/20' };
      case 'ready': return { icon: PackageCheck, title: 'Ready for Pickup', desc: 'Your order is ready!', color: 'text-green-500', bg: 'bg-green-500/20' };
      case 'out_for_delivery': return { icon: Bike, title: 'Out for Delivery', desc: 'Your order is on the way!', color: 'text-blue-500', bg: 'bg-blue-500/20' };
      case 'delivered': return { icon: CheckCircle, title: 'Delivered!', desc: 'Successfully delivered and payment has been received.', color: 'text-green-600', bg: 'bg-green-100' };
      case 'cancelled': return { icon: X, title: 'Cancelled', desc: 'This order was cancelled.', color: 'text-red-500', bg: 'bg-red-500/20' };
      default: return { icon: Clock, title: 'Order Placed!', desc: `Thank you for ordering, ${order.customer_name}.`, color: isMidnight ? 'text-rose-500' : 'text-yellow-600', bg: isMidnight ? 'bg-rose-500/20' : 'bg-yellow-100' };
    }
  };

  const statusInfo = getStatusDisplay();
  const StatusIcon = statusInfo.icon;

  return (
    <div className="max-w-2xl mx-auto py-10 space-y-8 animate-in fade-in zoom-in duration-500 px-4">
      <div className="flex flex-col items-center justify-center text-center space-y-4">
        <div className={`w-20 h-20 rounded-full flex items-center justify-center ${statusInfo.bg} ${statusInfo.color} transition-colors duration-500`}>
          <StatusIcon size={40} />
        </div>
        <h1 className="text-3xl font-black">{statusInfo.title}</h1>
        <p className="opacity-70 text-lg font-medium">{statusInfo.desc}</p>
      </div>

      <div className="bg-gray-50 dark:bg-gray-900 border dark:border-gray-800 rounded-3xl p-6 md:p-8 space-y-6 relative overflow-hidden shadow-sm">
        {order.status === 'delivered' && (
          <div className="absolute top-0 left-0 w-full h-1 bg-green-500"></div>
        )}
        
        <div className="flex justify-between items-center border-b dark:border-gray-800 pb-4">
          <div>
            <p className="text-sm opacity-60 mb-1">Order Number</p>
            <p className="text-2xl font-black">{order.order_number}</p>
          </div>
          <div className="text-right">
            <p className="text-sm opacity-60 mb-1">Status</p>
            <span className={`px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wider
              ${order.status === 'delivered' ? 'bg-green-100 text-green-700' : 'bg-gray-200 dark:bg-gray-800'}
            `}>
              {order.status}
            </span>
          </div>
        </div>

        <div className="space-y-4 border-b dark:border-gray-800 pb-4">
          <h3 className="font-bold">Delivery Details</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="opacity-60 mb-1">Location</p>
              <p className="font-semibold">{order.delivery_location}</p>
            </div>
            {order.room_number && (
              <div>
                <p className="opacity-60 mb-1">Room</p>
                <p className="font-semibold">{order.room_number}</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4 border-b dark:border-gray-800 pb-4">
          <h3 className="font-bold">Items</h3>
          <div className="space-y-3">
            {order.items.map((item: any) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span>{item.quantity} x {item.item_name}</span>
                <span className="font-semibold">₹{item.total_price}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-between items-end pt-2">
          <span className="font-bold">{order.status === 'delivered' ? 'Total Paid' : 'Total to Pay'}</span>
          <span className={`text-2xl font-black ${order.status === 'delivered' ? 'text-green-600' : (isMidnight ? 'text-rose-500' : 'text-yellow-600')}`}>
            ₹{order.total_amount}
          </span>
        </div>
      </div>
      
      <div className="text-center">
        <Link href="/" className="text-sm font-bold opacity-60 hover:opacity-100 transition-opacity">
          ← Back to Menu
        </Link>
      </div>
    </div>
  );
}
