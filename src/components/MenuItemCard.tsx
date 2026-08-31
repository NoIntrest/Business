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
  'Plain Maggi': 'https://www.mrcoconut.in/img/products/23_10_2021_15_14_469_pm.webp',
  'Egg Maggi': 'data:image/jpeg;base64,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',
  'Masala Fries': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQn5SDHTBSibI3U9sV9AYPIh-PBG71V6qItCYeVcPXyQQ&s=10',
  'Egg Cheese Sandwich': 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=800&q=80',
  'Egg Rice Bowl': 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=800&q=80',
  'Chicken Rice Bowl': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcThK5Bd39mL7xRllkmNtyVvjeYQbcEjOtuE0ZpeuxrYXA&s=10',
  'Double Chicken Rice Bowl': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcThK5Bd39mL7xRllkmNtyVvjeYQbcEjOtuE0ZpeuxrYXA&s=10',
  'Chicken Popcorn': 'https://images.unsplash.com/photo-1562967914-608f82629710?w=800&q=80',
  'French Fries': 'https://images.unsplash.com/photo-1576107232684-1279f390859f?w=800&q=80',
  'Egg Roll': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQb3yAVIEnDTjjXArim3z-3idywQu38FSz4yq1iycjf6w&s=10',
  'Double Egg Roll': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQb3yAVIEnDTjjXArim3z-3idywQu38FSz4yq1iycjf6w&s=10',
  'Chicken Roll': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQb3yAVIEnDTjjXArim3z-3idywQu38FSz4yq1iycjf6w&s=10',
  'Double Chicken Roll': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQb3yAVIEnDTjjXArim3z-3idywQu38FSz4yq1iycjf6w&s=10',
  'Extra Egg': 'https://images.unsplash.com/photo-1582169505937-b9992bd01ed9?w=800&q=80',
  'Extra Chicken': 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=800&q=80',
  'Extra Sauce': 'https://images.unsplash.com/photo-1472476443507-c7a5948772fc?w=800&q=80',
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
