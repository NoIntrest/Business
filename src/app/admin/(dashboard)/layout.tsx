import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, ShoppingBag, UtensilsCrossed, Package, Settings, LogOut } from 'lucide-react';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    redirect('/admin/login');
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r hidden md:flex flex-col">
        <div className="p-6 border-b">
          <h1 className="text-xl font-black text-gray-900">Admin Panel</h1>
          <p className="text-xs text-gray-500 mt-1 uppercase tracking-wider font-semibold">Kitchen Manager</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 font-medium">
          <Link href="/admin" className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 text-gray-700">
            <LayoutDashboard size={18} /> Dashboard
          </Link>
          <Link href="/admin/orders" className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 text-gray-700">
            <ShoppingBag size={18} /> Orders
          </Link>
          <Link href="/admin/menu" className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 text-gray-700">
            <UtensilsCrossed size={18} /> Menu
          </Link>
          <Link href="/admin/inventory" className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 text-gray-700">
            <Package size={18} /> Inventory
          </Link>
          <Link href="/admin/settings" className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 text-gray-700">
            <Settings size={18} /> Settings
          </Link>
        </nav>
        
        <div className="p-4 border-t">
          <form action="/api/auth/signout" method="post">
            <button type="submit" className="flex items-center gap-3 px-3 py-2 w-full text-left rounded-lg hover:bg-red-50 text-red-600 font-medium transition-colors">
              <LogOut size={18} /> Sign out
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {/* Mobile Header */}
        <header className="md:hidden bg-white border-b p-4 flex items-center justify-between">
          <h1 className="text-lg font-black">Admin Panel</h1>
          <Link href="/admin/settings">
             <Settings size={20} className="text-gray-500" />
          </Link>
        </header>
        
        <div className="p-4 md:p-8 flex-1 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
