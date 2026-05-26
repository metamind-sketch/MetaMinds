import React from 'react';
import { X, Trash2, ShoppingBag, Plus, Minus, ArrowRight, Lock } from 'lucide-react';
import { CartItem } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  cart: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  cart,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
}) => {
  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <div 
      className="fixed inset-0 z-40 font-sans cursor-default animate-in fade-in"
      id="cart-drawer-overlay"
    >
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-gray-900/40 backdrop-blur-xs" 
        id="cart-overlay-bg"
      />

      {/* Sheet panel */}
      <div 
        className="absolute right-0 top-0 bottom-0 max-w-md w-full bg-white shadow-2xl border-l border-gray-100 flex flex-col h-full animate-in slide-in-from-right duration-200"
        id="cart-drawer-sheet"
      >
        {/* Header */}
        <div className="p-5 border-b border-gray-100 flex items-center justify-between" id="cart-header">
          <div className="flex items-center gap-2.5">
            <div className="bg-blue-50 p-2 rounded-xl text-blue-600">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-gray-900 text-lg">Your Cart</h3>
              <p className="text-xs text-gray-500 font-mono">
                {cart.length === 0 ? 'Empty queue' : `${cart.length} unique resources`}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-colors"
            id="cart-close-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content list */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4" id="cart-items-body">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <div>
                <h4 className="font-bold text-gray-800 text-base">Your cart is currently empty</h4>
                <p className="text-xs text-gray-400 mt-1 max-w-xs">
                  Discover our advanced premium developer codebases and digital-certified books to start building your career today!
                </p>
              </div>
            </div>
          ) : (
            cart.map((item) => (
              <div 
                key={item.product.id}
                className="flex gap-4 p-3 rounded-2xl border border-gray-100 hover:border-blue-105 hover:shadow-sm transition-all"
                id={`cart-item-${item.product.id}`}
              >
                {/* Thumb */}
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-50 border border-gray-150 shrink-0">
                  <img 
                    src={item.product.imageUrl} 
                    alt={item.product.title} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <h4 className="font-bold text-gray-950 text-sm truncate leading-snug">
                      {item.product.title}
                    </h4>
                    <p className="text-xs text-blue-600 font-semibold font-mono mt-0.5">
                      ${item.product.price.toFixed(2)}
                    </p>
                  </div>

                  {/* Quantity Actions */}
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-100 p-1 rounded-lg">
                      <button
                        onClick={() => onUpdateQty(item.product.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="text-gray-500 hover:text-gray-900 bg-white border border-gray-150 rounded p-1 transition-colors disabled:opacity-40"
                        id="cart-item-dec"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-bold text-gray-800 font-mono px-1.5">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => onUpdateQty(item.product.id, item.quantity + 1)}
                        className="text-gray-500 hover:text-gray-900 bg-white border border-gray-150 rounded p-1 transition-colors"
                        id="cart-item-inc"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      onClick={() => onRemoveItem(item.product.id)}
                      className="text-gray-400 hover:text-rose-600 p-1 rounded hover:bg-rose-50 transition-colors"
                      title="Remove product"
                      id="cart-item-remove"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Summary & Proceed */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-gray-100 bg-gray-50/70 space-y-4" id="cart-footer">
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs text-gray-500">
                <span>Subtotal ({cart.reduce((sum, item) => sum + item.quantity, 0)} items):</span>
                <span className="font-mono">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-xs text-gray-500">
                <span>Handling fee:</span>
                <span className="text-emerald-600 font-bold uppercase text-[9px] bg-emerald-50 px-1.5 py-0.5 rounded">
                  FREE
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                <span className="font-bold text-gray-800 text-sm">Estimated Total:</span>
                <span className="font-extrabold text-blue-600 text-xl font-mono">${subtotal.toFixed(2)}</span>
              </div>
            </div>

            <div className="space-y-2">
              <button
                onClick={onCheckout}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2.5 transition-all hover:scale-[1.01] active:scale-95 shadow-lg shadow-blue-500/10 text-sm"
                id="cart-drawer-checkout-btn"
              >
                Proceed to Secure Checkout
                <ArrowRight className="w-4 h-4" />
              </button>
              <div className="flex items-center justify-center gap-1 text-[10px] text-gray-400 font-medium">
                <Lock className="w-3 h-3 text-emerald-500" />
                <span>Encrypted 256-bit secure purchase handshake</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
