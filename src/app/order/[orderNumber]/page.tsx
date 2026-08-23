import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import OrderTrackerClient from '@/components/OrderTrackerClient';

export default async function OrderConfirmationPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const supabase = await createClient();
  const { orderNumber } = await params;
  
  const { data: order } = await supabase
    .from('orders')
    .select(`
      *,
      items:order_items(*)
    `)
    .eq('order_number', orderNumber)
    .single();

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <h1 className="text-2xl font-bold mb-2">Order Not Found</h1>
        <p className="opacity-70 mb-6">We couldn&apos;t find order #{orderNumber}</p>
        <Link href="/" className="px-6 py-2 rounded-lg bg-yellow-500 text-black font-bold">
          Return to Menu
        </Link>
      </div>
    );
  }

  return <OrderTrackerClient initialOrder={order} />;
}
