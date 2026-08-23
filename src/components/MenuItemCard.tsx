'use client';


import { useAppStore } from '@/store/useAppStore';
import { useCartStore } from '@/store/useCartStore';
import toast from 'react-hot-toast';

interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  hostel_price: number;
  midnight_price: number;
  stock_quantity: number;
  is_available: boolean;
  image_url: string | null;
}

// High-quality fallback images based on exact item names
const exactImages: Record<string, string> = {
  'Plain Maggi': 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=800&q=80',
  'Egg Maggi': 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=800&q=80',
  'Masala Fries': 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=800&q=80',
  'Egg Cheese Sandwich': 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=800&q=80',
  'Egg Rice Bowl': 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&q=80',
  'Chicken Rice Bowl': 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&q=80',
  'Double Chicken Rice Bowl': 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&q=80',
  'Chicken Popcorn': 'https://images.unsplash.com/photo-1562967914-608f82629710?w=800&q=80',
  'French Fries': 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=800&q=80',
  'Egg Roll': 'https://images.unsplash.com/photo-1562059390-a761a084768e?w=800&q=80',
  'Double Egg Roll': 'https://images.unsplash.com/photo-1562059390-a761a084768e?w=800&q=80',
  'Chicken Roll': 'https://images.unsplash.com/photo-1562059390-a761a084768e?w=800&q=80',
  'Double Chicken Roll': 'https://images.unsplash.com/photo-1562059390-a761a084768e?w=800&q=80',
  'Extra Egg': 'https://images.unsplash.com/photo-1582169505937-b9992bd01ed9?w=800&q=80',
  'Extra Chicken': 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=800&q=80',
  'Extra Sauce': 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80',
};

function getFallbackImage(name: string) {
  return exactImages[name] || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80'; // generic food
}

export function MenuItemCard({ item }: { item: MenuItem }) {
  const { mode } = useAppStore();
  const { addItem, items, updateQuantity, removeItem } = useCartStore();

  const isMidnight = mode === 'midnight';
  const price = isMidnight ? item.midnight_price : item.hostel_price;
  const isClosed = mode === 'closed';

  const cartItem = items.find((i) => i.menu_item_id === item.id);
  const currentQuantityInCart = cartItem?.quantity || 0;
  const isOutOfStock = !item.is_available || (item.stock_quantity - currentQuantityInCart <= 0);

  const displayImage = item.image_url || getFallbackImage(item.name);

  const handleAdd = () => {
    if (isClosed) {
      toast.error('We are currently closed.');
      return;
    }
    if (isOutOfStock) {
      toast.error('Out of stock!');
      return;
    }
    
    addItem({
      menu_item_id: item.id,
      name: item.name,
      quantity: 1,
      hostel_price: item.hostel_price,
      midnight_price: item.midnight_price,
      image_url: displayImage
    });
    
    toast.success(`Added ${item.name} to cart`);
  };

  return (
    <div className={`group flex flex-row p-4 rounded-3xl border transition-all duration-300 ${
      isMidnight 
        ? 'border-gray-800/60 bg-gray-900/60 hover:bg-gray-800 hover:border-rose-500/30 hover:shadow-[0_8px_30px_rgb(0,0,0,0.4)]' 
        : 'border-gray-100 bg-white hover:border-yellow-200 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)]'
    } hover:-translate-y-1`}>
      
      {/* Details Section */}
      <div className="flex-1 pr-4 flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-lg leading-tight mb-1 group-hover:text-yellow-600 dark:group-hover:text-rose-400 transition-colors">
            {item.name}
          </h3>
          <div className="flex items-center gap-2 mb-2">
            <span className={`font-black text-xl ${isMidnight ? 'text-rose-400' : 'text-gray-900'}`}>
              ₹{price}
            </span>
          </div>
          {item.description && (
            <p className="text-sm opacity-60 line-clamp-2 leading-relaxed mb-3">{item.description}</p>
          )}
        </div>
        
        <div className="mt-auto">
          {isOutOfStock ? (
            <span className="text-xs font-bold text-red-500 bg-red-500/10 px-2.5 py-1 rounded-md inline-block">
              Out of Stock
            </span>
          ) : (
            <span className="text-xs font-bold opacity-40">
              {item.stock_quantity > 0 && item.stock_quantity <= 5 ? `Only ${item.stock_quantity} left!` : ''}
            </span>
          )}
        </div>
      </div>
      
      {/* Image & Action Section */}
      <div className="flex flex-col items-center justify-between w-28 md:w-32 shrink-0 relative">
        <div className="w-full aspect-square rounded-2xl overflow-hidden bg-gray-100 shadow-sm relative isolate">
          <img 
            src={displayImage} 
            alt={item.name} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
          {/* Overlay gradient for better depth */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
        
        {currentQuantityInCart > 0 ? (
          <div className={`absolute -bottom-3 shadow-md flex items-center justify-between px-1 py-1 rounded-xl font-black text-sm transition-all h-9 w-24
            ${isMidnight 
              ? 'bg-rose-500 text-white shadow-rose-500/25' 
              : 'bg-white text-yellow-600 border-2 border-yellow-100 shadow-yellow-500/10'}
          `}>
            <button 
              onClick={() => {
                if (currentQuantityInCart === 1) removeItem(item.id);
                else updateQuantity(item.id, currentQuantityInCart - 1);
              }}
              className="px-3 h-full flex items-center justify-center hover:opacity-70 active:scale-90 transition-transform"
            >−</button>
            <span>{currentQuantityInCart}</span>
            <button 
              onClick={() => {
                if (isOutOfStock) { toast.error('Out of stock!'); return; }
                updateQuantity(item.id, currentQuantityInCart + 1);
              }}
              className="px-3 h-full flex items-center justify-center hover:opacity-70 active:scale-90 transition-transform"
            >+</button>
          </div>
        ) : (
          <button 
            onClick={handleAdd}
            disabled={isClosed || isOutOfStock}
            className={`absolute -bottom-3 shadow-md flex items-center justify-center gap-1.5 px-6 py-2 rounded-xl font-black text-sm transition-all active:scale-95 h-9 w-24
              ${isOutOfStock || isClosed
                ? 'opacity-50 cursor-not-allowed bg-gray-200 text-gray-500 dark:bg-gray-800' 
                : isMidnight 
                  ? 'bg-rose-500 text-white hover:bg-rose-400 hover:shadow-rose-500/25'
                  : 'bg-white text-yellow-600 border-2 border-yellow-100 hover:bg-yellow-50 hover:border-yellow-200 hover:shadow-yellow-500/10'
              }
            `}
          >
            ADD
          </button>
        )}
      </div>
    </div>
  );
}
