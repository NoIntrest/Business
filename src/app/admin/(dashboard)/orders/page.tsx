import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { Phone, MapPin } from 'lucide-react';
import RealtimeOrdersRefresh from '@/components/RealtimeOrdersRefresh';

export const revalidate = 0;

export default async function OrdersPage() {
  const supabase = await createClient();
  
  const { data: orders } = await supabase
    .from('orders')
    .select(`
      *,
      items:order_items(*)
    `)
    .neq('status', 'archived')
    .order('created_at', { ascending: false });

  async function updateStatus(formData: FormData) {
    'use server';
    const supabase = await createClient();
    const id = formData.get('id') as string;
    const status = formData.get('status') as string;
    
    await supabase.from('orders').update({ status }).eq('id', id);
    revalidatePath('/admin/orders');
  }

  async function deleteOrder(formData: FormData) {
    'use server';
    const supabase = await createClient();
    const id = formData.get('id') as string;
    
    await supabase.from('orders').delete().eq('id', id);
    revalidatePath('/admin/orders');
  }

  return (
    <div className="space-y-6">
      <RealtimeOrdersRefresh />
      <div>
        <h2 className="text-2xl font-bold">Order Management</h2>
        <p className="text-gray-500">View and manage all customer orders.</p>
      </div>

      <div className="grid gap-4">
        {orders?.map((order) => (
          <div key={order.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-6">
            
            {/* Left Col: Details */}
            <div className="flex-1 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-black text-lg">{order.order_number}</span>
                    <span className={`px-2 py-0.5 text-xs font-bold rounded-full uppercase ${order.mode === 'midnight' ? 'bg-rose-100 text-rose-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {order.mode}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">
                    {new Date(order.created_at).toLocaleString('en-IN')}
                  </p>
                </div>
                
                <div className="text-right">
                  <p className="text-2xl font-black">₹{order.total_amount}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl text-sm">
                <div>
                  <p className="text-gray-500 font-semibold mb-1">Customer</p>
                  <p className="font-bold">{order.customer_name}</p>
                  <a href={`tel:${order.customer_phone}`} className="flex items-center gap-1 text-blue-600 hover:underline mt-1">
                    <Phone size={14} /> {order.customer_phone}
                  </a>
                </div>
                <div>
                  <p className="text-gray-500 font-semibold mb-1">Delivery</p>
                  <p className="font-bold flex items-center gap-1">
                    <MapPin size={14} /> {order.delivery_location} {order.room_number ? `- ${order.room_number}` : ''}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-gray-500 mb-2">Items</p>
                <ul className="space-y-1 text-sm font-medium">
                  {order.items.map((item: any) => (
                    <li key={item.id} className="flex justify-between">
                      <span>{item.quantity} x {item.item_name}</span>
                      <span className="text-gray-500">₹{item.total_price}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right Col: Actions */}
            <div className="w-full md:w-48 flex flex-col justify-between border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-6">
              <div>
                <p className="text-sm text-gray-500 font-semibold mb-2">Current Status</p>
                <span className="px-3 py-1 bg-gray-900 text-white text-sm font-bold rounded-lg uppercase tracking-wider block text-center">
                  {order.status}
                </span>
              </div>

              {order.status !== 'delivered' ? (
                <form action={updateStatus} className="space-y-2 mt-4 flex-1 flex flex-col justify-end">
                  <input type="hidden" name="id" value={order.id} />
                  <select 
                    name="status" 
                    defaultValue={order.status}
                    className="w-full p-2 border rounded-lg text-sm font-semibold bg-gray-50 outline-none"
                  >
                    <option value="pending">Pending</option>
                    <option value="accepted">Accepted</option>
                    <option value="preparing">Preparing</option>
                    <option value="ready">Ready</option>
                    <option value="out_for_delivery">Out for Delivery</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <button type="submit" className="w-full py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors">
                    Update Status
                  </button>
                </form>
              ) : (
                <div className="mt-4 flex-1 flex flex-col justify-end">
                  <div className="w-full py-2 bg-green-100 text-green-700 rounded-lg font-bold text-center">
                    Order Completed
                  </div>
                </div>
              )}
              
              {order.status === 'cancelled' && (
                <form action={deleteOrder} className="mt-2">
                  <input type="hidden" name="id" value={order.id} />
                  <button type="submit" className="w-full py-2 bg-red-100 text-red-600 rounded-lg font-bold hover:bg-red-200 transition-colors">
                    Delete Order
                  </button>
                </form>
              )}
            </div>

          </div>
        ))}

        {(!orders || orders.length === 0) && (
          <div className="text-center p-12 bg-white rounded-2xl border border-gray-100 text-gray-500">
            No orders found.
          </div>
        )}
      </div>
    </div>
  );
}
