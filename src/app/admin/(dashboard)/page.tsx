import { createClient } from '@/lib/supabase/server';
import { ShoppingBag, TrendingUp, Clock, CheckCircle } from 'lucide-react';

export const revalidate = 0; // Dynamic route

export default async function AdminDashboard() {
  const supabase = await createClient();
  
  // Get today's beginning
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Fetch orders
  const { data: orders } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });
    
  const allOrders = orders || [];
  const todaysOrders = allOrders.filter(o => new Date(o.created_at) >= today);
  
  const pendingCount = todaysOrders.filter(o => o.status === 'pending').length;
  const preparingCount = todaysOrders.filter(o => o.status === 'preparing').length;
  const deliveredCount = todaysOrders.filter(o => o.status === 'delivered').length;
  const todaysRevenue = todaysOrders
    .filter(o => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total_amount, 0);

  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  const monthlyRevenue = allOrders
    .filter(o => o.status !== 'cancelled' && new Date(o.created_at).getMonth() === currentMonth && new Date(o.created_at).getFullYear() === currentYear)
    .reduce((sum, o) => sum + o.total_amount, 0);

  const yearlyRevenue = allOrders
    .filter(o => o.status !== 'cancelled' && new Date(o.created_at).getFullYear() === currentYear)
    .reduce((sum, o) => sum + o.total_amount, 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Overview</h2>
        <p className="text-gray-500">Welcome back. Here's what's happening today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Stat Cards */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <ShoppingBag size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-semibold">Today's Orders</p>
            <p className="text-2xl font-black">{todaysOrders.length}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-yellow-50 text-yellow-600 flex items-center justify-center shrink-0">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-semibold">Pending/Preparing</p>
            <p className="text-2xl font-black">{pendingCount + preparingCount}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center shrink-0">
            <CheckCircle size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-semibold">Delivered Today</p>
            <p className="text-2xl font-black">{deliveredCount}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-semibold">Today&apos;s Revenue</p>
            <p className="text-2xl font-black">₹{todaysRevenue}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-semibold">Monthly Revenue</p>
            <p className="text-2xl font-black">₹{monthlyRevenue}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-semibold">Yearly Revenue</p>
            <p className="text-2xl font-black">₹{yearlyRevenue}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-bold">Recent Orders</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-sm">
              <tr>
                <th className="p-4 font-semibold">Order</th>
                <th className="p-4 font-semibold">Customer</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold">Amount</th>
                <th className="p-4 font-semibold">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {allOrders.filter(o => o.status !== 'archived').slice(0, 5).map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4 font-bold">{order.order_number}</td>
                  <td className="p-4">
                    <p className="font-semibold">{order.customer_name}</p>
                    <p className="text-xs text-gray-500">{order.delivery_location} {order.room_number ? `- ${order.room_number}` : ''}</p>
                  </td>
                  <td className="p-4">
                    <span className="px-2 py-1 bg-gray-100 text-xs font-bold rounded uppercase tracking-wider">
                      {order.status}
                    </span>
                  </td>
                  <td className="p-4 font-semibold">₹{order.total_amount}</td>
                  <td className="p-4 text-sm text-gray-500">
                    {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                </tr>
              ))}
              {allOrders.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-500">No orders yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
