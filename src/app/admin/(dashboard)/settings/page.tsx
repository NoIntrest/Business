import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export const revalidate = 0;

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: settings } = await supabase.from('settings').select('*').single();

  async function updateSettings(formData: FormData) {
    'use server';
    const supabase = await createClient();
    
    const updates = {
      hk_start_time: formData.get('hk_start_time') as string,
      hk_end_time: formData.get('hk_end_time') as string,
      mk_start_time: formData.get('mk_start_time') as string,
      mk_end_time: formData.get('mk_end_time') as string,
      force_mode: formData.get('force_mode') as string,
      low_stock_threshold: parseInt(formData.get('low_stock_threshold') as string, 10),
      restaurant_name: formData.get('restaurant_name') as string,
      contact_phone: formData.get('contact_phone') as string,
      custom_notice_text: formData.get('custom_notice_text') as string,
      custom_notice_active: formData.get('custom_notice_active') === 'on',
    };

    await supabase.from('settings').update(updates).eq('id', settings.id);
    revalidatePath('/', 'layout'); // Revalidate everything since settings dictate global mode
  }

  if (!settings) return null;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-bold">Application Settings</h2>
        <p className="text-gray-500">Configure operating hours, manual overrides, and business details.</p>
      </div>

      <form action={updateSettings} className="space-y-8">
        
        {/* Operating Modes */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <h3 className="text-lg font-bold border-b pb-2">Active Mode Control</h3>
          
          <div>
            <label className="block text-sm font-semibold mb-2">Force System Mode</label>
            <select 
              name="force_mode" 
              defaultValue={settings.force_mode}
              className="w-full p-3 border rounded-xl outline-none focus:border-gray-900 bg-gray-50"
            >
              <option value="automatic">Automatic (Based on Schedule)</option>
              <option value="hostel">Force Hostel Kitchen</option>
              <option value="midnight">Force Midnight Kitchen</option>
              <option value="closed">Force Closed</option>
            </select>
            <p className="text-xs text-gray-500 mt-2">
              If set to Automatic, the system uses the timezone `Asia/Kolkata` and the schedules below.
            </p>
          </div>
        </div>

        {/* Global Notification */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b pb-2">
            <h3 className="text-lg font-bold">Global Notification Banner</h3>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" name="custom_notice_active" defaultChecked={settings.custom_notice_active} className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              <span className="ml-3 text-sm font-medium text-gray-900">Active</span>
            </label>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">Notice Text</label>
            <textarea
              name="custom_notice_text"
              defaultValue={settings.custom_notice_text || ''}
              placeholder="e.g. We are experiencing heavy demand, deliveries may be delayed by 15 mins."
              className="w-full p-3 border rounded-xl outline-none focus:border-gray-900 bg-gray-50 h-24 resize-none"
            />
          </div>
        </div>

        {/* Operating Schedule */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <h3 className="text-lg font-bold border-b pb-2">Operating Schedule</h3>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-bold text-yellow-600">Hostel Kitchen</h4>
              <div>
                <label className="block text-xs font-semibold mb-1 text-gray-500">Start Time</label>
                <input type="time" name="hk_start_time" defaultValue={settings.hk_start_time} className="w-full p-3 border rounded-xl outline-none focus:border-yellow-500 bg-gray-50" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-gray-500">End Time</label>
                <input type="time" name="hk_end_time" defaultValue={settings.hk_end_time} className="w-full p-3 border rounded-xl outline-none focus:border-yellow-500 bg-gray-50" />
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-bold text-rose-600">Midnight Kitchen</h4>
              <div>
                <label className="block text-xs font-semibold mb-1 text-gray-500">Start Time</label>
                <input type="time" name="mk_start_time" defaultValue={settings.mk_start_time} className="w-full p-3 border rounded-xl outline-none focus:border-rose-500 bg-gray-50" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-gray-500">End Time</label>
                <input type="time" name="mk_end_time" defaultValue={settings.mk_end_time} className="w-full p-3 border rounded-xl outline-none focus:border-rose-500 bg-gray-50" />
              </div>
            </div>
          </div>
        </div>

        {/* Business Details */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <h3 className="text-lg font-bold border-b pb-2">Business Details</h3>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Restaurant Name</label>
              <input type="text" name="restaurant_name" defaultValue={settings.restaurant_name} className="w-full p-3 border rounded-xl outline-none focus:border-gray-900 bg-gray-50" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Contact Phone</label>
              <input type="tel" name="contact_phone" defaultValue={settings.contact_phone} className="w-full p-3 border rounded-xl outline-none focus:border-gray-900 bg-gray-50" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Low Stock Warning Threshold</label>
              <input type="number" min="0" name="low_stock_threshold" defaultValue={settings.low_stock_threshold} className="w-full p-3 border rounded-xl outline-none focus:border-gray-900 bg-gray-50" />
            </div>
          </div>
        </div>

        <button type="submit" className="w-full py-4 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-colors">
          Save All Settings
        </button>

      </form>
    </div>
  );
}
