import { createClient } from '@/lib/supabase/server';
import { MenuItemCard } from '@/components/MenuItemCard';

export const revalidate = 60; // Revalidate every 60 seconds

export default async function Home() {
  const supabase = await createClient();

  // Fetch categories
  const { data: categories, error: catError } = await supabase
    .from('menu_categories')
    .select('*')
    .eq('is_archived', false)
    .order('sort_order', { ascending: true });

  // Fetch active menu items
  const { data: menuItems, error: itemsError } = await supabase
    .from('menu_items')
    .select('*')
    .eq('is_available', true)
    .eq('is_archived', false)
    .neq('name', 'Chicken Popcorn');

  if (catError || itemsError) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] text-center space-y-4">
        <p className="text-xl font-bold text-red-600">Failed to load menu</p>
        <p className="text-sm opacity-70">
          Error: {catError?.message || itemsError?.message}
        </p>
        <p className="text-sm font-semibold">Did you remember to run the SQL migrations in Supabase?</p>
      </div>
    );
  }

  if (!categories || !menuItems) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <p className="text-xl font-semibold opacity-50">Loading menu...</p>
      </div>
    );
  }

  // Group items by category
  const groupedItems = categories.map((category) => ({
    ...category,
    items: menuItems.filter((item) => item.category_id === category.id),
  })).filter(category => category.items.length > 0);

  return (
    <div className="space-y-16 pb-32 pt-4">
      {/* Hero Section / Banner */}
      <div className="relative h-48 md:h-64 rounded-[2rem] overflow-hidden shadow-2xl flex items-center justify-center isolate group">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1600&q=80" 
            alt="Delicious Food Banner" 
            className="w-full h-full object-cover transition-transform duration-[10s] group-hover:scale-110"
          />
        </div>
        {/* Gradients to blend with modes */}
        <div className={`absolute inset-0 z-10 transition-colors duration-700
          ${catError || itemsError ? 'bg-black/60' : 'bg-gradient-to-r from-black/80 via-black/50 to-transparent dark:from-black/90 dark:via-black/70 dark:to-transparent'}
        `} />
        
        <div className="relative z-20 w-full px-8 md:px-12 flex flex-col justify-center h-full">
           <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight drop-shadow-lg mb-2 max-w-lg leading-tight">
              Late night <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500 dark:from-rose-400 dark:to-purple-500">
                cravings?
              </span>
           </h1>
           <p className="text-white/80 font-medium text-lg md:text-xl drop-shadow max-w-sm">
             We've got exactly what you need.
           </p>
        </div>
      </div>

      {groupedItems.map((category) => (
        <section key={category.id} className="space-y-8 scroll-mt-24" id={category.name.toLowerCase().replace(/\s+/g, '-')}>
          <div className="flex items-center gap-4">
            <h2 className="text-2xl md:text-3xl font-black tracking-tight shrink-0">
               {category.name}
            </h2>
            <div className="h-px flex-1 bg-gradient-to-r from-gray-200 to-transparent dark:from-gray-800" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
            {category.items.map((item: any) => (
              <MenuItemCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
