import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { Plus } from 'lucide-react';
import { ImageUploadForm } from '@/components/admin/ImageUploadForm';

export const revalidate = 0;

export default async function MenuPage() {
  const supabase = await createClient();
  
  const { data: categories } = await supabase.from('menu_categories').select('*').eq('is_archived', false).order('sort_order');
  const { data: items } = await supabase.from('menu_items').select('*').eq('is_archived', false).order('name');

  async function addMenuItem(formData: FormData) {
    'use server';
    const supabase = await createClient();
    
    const imageFile = formData.get('image') as File | null;
    let image_url = null;

    if (imageFile && imageFile.size > 0) {
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const { data, error } = await supabase.storage.from('food_images').upload(fileName, imageFile);
      if (data) {
        const { data: publicUrlData } = supabase.storage.from('food_images').getPublicUrl(fileName);
        image_url = publicUrlData.publicUrl;
      } else {
        console.error("Upload error:", error);
      }
    }

    const newItem = {
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      category_id: formData.get('category_id') as string,
      hostel_price: parseFloat(formData.get('hostel_price') as string),
      midnight_price: parseFloat(formData.get('midnight_price') as string),
      stock_quantity: parseInt(formData.get('stock_quantity') as string, 10),
      is_available: true,
      image_url,
    };

    await supabase.from('menu_items').insert([newItem]);
    revalidatePath('/admin/menu');
  }

  async function updateItemImage(formData: FormData) {
    'use server';
    const supabase = await createClient();
    const itemId = formData.get('item_id') as string;
    const imageFile = formData.get('image') as File | null;
    
    if (imageFile && imageFile.size > 0) {
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const { data, error } = await supabase.storage.from('food_images').upload(fileName, imageFile);
      
      if (data) {
        const { data: publicUrlData } = supabase.storage.from('food_images').getPublicUrl(fileName);
        await supabase.from('menu_items').update({ image_url: publicUrlData.publicUrl }).eq('id', itemId);
      }
    } else if (formData.get('action') === 'remove') {
      await supabase.from('menu_items').update({ image_url: null }).eq('id', itemId);
    }
    
    revalidatePath('/admin/menu');
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold">Menu Management</h2>
          <p className="text-gray-500">Add, edit, or remove items from your menu.</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* Add New Item Form */}
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm h-fit">
          <h3 className="font-bold border-b pb-2 mb-4 flex items-center gap-2">
            <Plus size={18} /> Add New Item
          </h3>
          <form action={addMenuItem} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1 text-gray-500">Name</label>
              <input required type="text" name="name" className="w-full p-2 border rounded-lg outline-none focus:border-gray-900 bg-gray-50 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 text-gray-500">Description</label>
              <textarea name="description" className="w-full p-2 border rounded-lg outline-none focus:border-gray-900 bg-gray-50 text-sm h-20" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 text-gray-500">Category</label>
              <select required name="category_id" className="w-full p-2 border rounded-lg outline-none focus:border-gray-900 bg-gray-50 text-sm">
                {categories?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1 text-gray-500">HK Price</label>
                <input required type="number" step="0.01" name="hostel_price" className="w-full p-2 border rounded-lg outline-none focus:border-gray-900 bg-gray-50 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-gray-500">MK Price</label>
                <input required type="number" step="0.01" name="midnight_price" className="w-full p-2 border rounded-lg outline-none focus:border-gray-900 bg-gray-50 text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 text-gray-500">Initial Stock</label>
              <input required type="number" name="stock_quantity" defaultValue="0" className="w-full p-2 border rounded-lg outline-none focus:border-gray-900 bg-gray-50 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 text-gray-500">Image</label>
              <input type="file" name="image" accept="image/*" className="w-full p-2 border rounded-lg outline-none focus:border-gray-900 bg-gray-50 text-sm" />
            </div>
            <button type="submit" className="w-full py-2 bg-gray-900 text-white rounded-lg font-bold hover:bg-gray-800 transition-colors mt-2 text-sm">
              Add Item
            </button>
          </form>
        </div>

        {/* List of Items */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="p-4 font-semibold">Item</th>
                  <th className="p-4 font-semibold">Category</th>
                  <th className="p-4 font-semibold">HK Price</th>
                  <th className="p-4 font-semibold">MK Price</th>
                  <th className="p-4 font-semibold">Image</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items?.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4">
                      <p className="font-bold">{item.name}</p>
                      {item.description && <p className="text-xs text-gray-500 line-clamp-1 mt-1">{item.description}</p>}
                    </td>
                    <td className="p-4 text-gray-500">
                      {categories?.find(c => c.id === item.category_id)?.name}
                    </td>
                    <td className="p-4 font-semibold text-yellow-600">₹{item.hostel_price}</td>
                    <td className="p-4 font-semibold text-rose-600">₹{item.midnight_price}</td>
                    <td className="p-4">
                      <ImageUploadForm 
                        itemId={item.id} 
                        imageUrl={item.image_url} 
                        itemName={item.name} 
                        updateAction={updateItemImage} 
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
