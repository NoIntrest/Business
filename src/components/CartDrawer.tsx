'use client';

import { X, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useCartStore, getCartTotal } from '@/store/useCartStore';
import { useAppStore } from '@/store/useAppStore';
import { useRouter } from 'next/navigation';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, updateQuantity, removeItem } = useCartStore();
  const { mode } = useAppStore();
  const router = useRouter();

  const isMidnight = mode === 'midnight';
  const total = getCartTotal(items, mode);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div className={`fixed inset-y-0 right-0 z-50 w-full md:w-[400px] shadow-2xl flex flex-col transition-transform duration-300 ease-in-out transform
        ${isMidnight ? 'bg-gray-900 border-l border-gray-800' : 'bg-white'}
      `}>
        {/* Header */}
        <div className={`flex items-center justify-between p-4 border-b ${isMidnight ? 'border-gray-800' : 'border-gray-100'}`}>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <ShoppingBag size={20} className={isMidnight ? 'text-rose-500' : 'text-yellow-500'} />
            Your Order
          </h2>
          <button 
            onClick={onClose}
            className={`p-2 rounded-full hover:bg-gray-100 ${isMidnight ? 'hover:bg-gray-800 text-gray-400' : 'text-gray-500'}`}
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-50 space-y-4">
              <ShoppingBag size={48} />
              <p>Your cart is empty.</p>
            </div>
          ) : (
            items.map((item) => {
              const price = mode === 'midnight' ? item.midnight_price : item.hostel_price;
              
              return (
                <div key={item.menu_item_id} className={`flex gap-4 p-3 rounded-2xl border ${isMidnight ? 'border-gray-800 bg-gray-800/50' : 'border-gray-100 bg-white'}`}>
                  <div className="flex-1">
                    <h3 className="font-semibold text-sm">{item.name}</h3>
                    <p className={`text-sm font-bold mt-1 ${isMidnight ? 'text-rose-400' : 'text-yellow-600'}`}>
                      ₹{price}
                    </p>
                  </div>
                  
                  <div className={`flex items-center gap-3 px-2 rounded-lg ${isMidnight ? 'bg-gray-900' : 'bg-gray-50'}`}>
                    <button 
                      onClick={() => item.quantity > 1 ? updateQuantity(item.menu_item_id, item.quantity - 1) : removeItem(item.menu_item_id)}
                      className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="font-semibold text-sm w-4 text-center">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.menu_item_id, item.quantity + 1)}
                      className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className={`p-4 border-t ${isMidnight ? 'border-gray-800 bg-gray-900' : 'border-gray-100 bg-white'}`}>
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm font-medium text-gray-500">Total Amount</span>
              <span className="text-xl font-bold">₹{total}</span>
            </div>
            
            {mode === 'closed' ? (
              <div className="w-full py-3 px-4 rounded-xl text-center font-bold bg-red-100 text-red-700">
                Currently Closed
              </div>
            ) : (
              <button 
                onClick={() => {
                  onClose();
                  router.push('/checkout');
                }}
                className={`w-full py-4 rounded-xl text-center font-bold transition-transform active:scale-[0.98]
                  ${isMidnight 
                    ? 'bg-rose-600 text-white hover:bg-rose-500' 
                    : 'bg-yellow-500 text-black hover:bg-yellow-400'}
                `}
              >
                Proceed to Checkout
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );
}
