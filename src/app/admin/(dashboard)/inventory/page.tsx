import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export const revalidate = 0;

export default async function InventoryPage() {
  const supabase = await createClient();
  
  const { data: items } = await supabase
    .from('menu_items')
    .select('*, menu_categories(name)')
    .order('name', { ascending: true });

  const { data: settings } = await supabase.from('settings').select('low_stock_threshold').single();
  const threshold = settings?.low_stock_threshold || 5;

  async function updateStock(formData: FormData) {
    'use server';
    const supabase = await createClient();
    const id = formData.get('id') as string;
    const stock_quantity = parseInt(formData.get('stock_quantity') as string, 10);
    const is_available = formData.get('is_available') === 'true';
    
    await supabase.from('menu_items').update({ stock_quantity, is_available }).eq('id', id);
    revalidatePath('/admin/inventory');
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Inventory Management</h2>
        <p className="text-gray-500">Quickly adjust stock levels and availability.</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-sm">
              <tr>
                <th className="p-4 font-semibold">Item Name</th>
                <th className="p-4 font-semibold">Category</th>
                <th className="p-4 font-semibold">Stock</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items?.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4">
                    <p className="font-bold">{item.name}</p>
                    {item.stock_quantity <= threshold && item.stock_quantity > 0 && (
                      <span className="text-xs text-orange-600 font-bold">⚠️ Low Stock</span>
                    )}
                  </td>
                  <td className="p-4 text-sm text-gray-500">
                    {item.menu_categories?.name}
                  </td>
                  <td className="p-4">
                    <form action={updateStock} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={item.id} />
                      <input type="hidden" name="is_available" value={item.is_available.toString()} />
                      <input 
                        type="number" 
                        name="stock_quantity" 
                        defaultValue={item.stock_quantity}
                        min="0"
                        className="w-20 p-2 border rounded-lg text-sm text-center outline-none focus:border-blue-500 font-bold"
                      />
                      <button type="submit" className="px-3 py-2 bg-blue-50 text-blue-600 font-bold rounded-lg hover:bg-blue-100 text-sm">
                        Save
                      </button>
                    </form>
                  </td>
                  <td className="p-4">
                    <form action={updateStock}>
                      <input type="hidden" name="id" value={item.id} />
                      <input type="hidden" name="stock_quantity" value={item.stock_quantity.toString()} />
                      <input type="hidden" name="is_available" value={(!item.is_available).toString()} />
                      <button 
                        type="submit"
                        className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                          item.is_available 
                            ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                            : 'bg-red-100 text-red-700 hover:bg-red-200'
                        }`}
                      >
                        {item.is_available ? 'Available' : 'Unavailable'}
                      </button>
                    </form>
                  </td>
                  <td className="p-4 text-right">
                    {/* Placeholder for more actions if needed */}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
