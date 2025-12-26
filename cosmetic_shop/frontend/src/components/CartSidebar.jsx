import React, { useContext, useState } from 'react';
import { X, Plus, Minus, Trash2 } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import AuthModal from './AuthModal'; 

export default function CartSidebar({ isOpen, onClose }) {
  const { cart, addToCart, removeFromCart, cartTotal, isLoggedIn, finalTotal, loyaltyDiscount } = useContext(CartContext);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // --- Logic Calculations ---
  const shippingFee = cartTotal > 100 || cartTotal === 0 ? 0 : 15.00;
  const estimatedTax = cartTotal * 0.10;
  const grandTotal = (isLoggedIn ? finalTotal : cartTotal) + shippingFee + estimatedTax;

  const handleCheckoutClick = () => {
    if (isLoggedIn) {
      window.location.href = '/checkout';
    } else {
      setShowAuthModal(true); 
    }
  };

  return (
    <>
      {/* Overlay */}
      <div 
        className={`fixed inset-0 bg-black/20 backdrop-blur-sm z-[60] transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} 
        onClick={onClose}
      />

      {/* Sidebar */}
      <div className={`fixed right-0 top-0 h-full w-full max-w-md bg-white z-[70] shadow-2xl transition-transform duration-500 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex flex-col h-full">
          
          <div className="p-6 border-b flex justify-between items-center">
            <h2 className="font-serif text-xl text-beauty-charcoal uppercase tracking-widest">Your Selection</h2>
            <X className="cursor-pointer text-gray-400 hover:text-beauty-charcoal" onClick={onClose} />
          </div>

          {/* Sidebar Body */}
          <div className="flex-1 overflow-y-auto p-6">
            
            {/* THE SNIPPET: Loyalty Reward Call-to-Action */}
            {!isLoggedIn && cart.length > 0 && (
              <div className="bg-[#f3a5b5]/10 p-5 rounded-xl border-l-4 border-[#f3a5b5] mb-8 shadow-sm animate-in fade-in slide-in-from-top-2 duration-500">
                <p className="text-xs font-bold text-[#e894a4] uppercase tracking-tight">
                  Member Reward: You could save up to ${(cartTotal * 0.1).toFixed(2)} on this order!
                </p>
                <button 
                  onClick={() => setShowAuthModal(true)} 
                  className="text-[10px] underline uppercase font-black text-gray-600 mt-2 hover:text-black transition-colors"
                >
                  Check my loyalty status
                </button>
              </div>
            )}

            {cart.length === 0 ? (
              <div className="text-center mt-20 text-gray-400 font-serif italic">Your bag is currently empty.</div>
            ) : (
              cart.map((item) => (
                <div key={item.sku.id} className="flex gap-4 mb-8 group">
                  <div className="w-20 h-24 bg-gray-50 rounded-lg overflow-hidden shadow-sm">
                    <img src={item.sku.image || '/placeholder.png'} className="w-full h-full object-cover" alt="" />
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <h4 className="text-sm font-medium text-beauty-charcoal">{item.sku.variant_name}</h4>
                      <button onClick={() => removeFromCart(item.sku.id)}>
                        <Trash2 size={14} className="text-gray-300 hover:text-red-400 transition-colors" />
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">${item.sku.price}</p>
                    
                    <div className="flex items-center gap-4 mt-4">
                      <div className="flex items-center border border-gray-100 rounded-lg shadow-sm">
                        <button onClick={() => addToCart(item.sku, -1)} className="p-2 hover:bg-gray-50"><Minus size={10}/></button>
                        <span className="text-xs w-6 text-center font-bold">{item.quantity}</span>
                        <button onClick={() => addToCart(item.sku, 1)} className="p-2 hover:bg-gray-50"><Plus size={10}/></button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Checkout Footer */}
          {cart.length > 0 && (
            <div className="p-6 border-t bg-gray-50/80 space-y-3">
              <div className="flex justify-between text-[10px] text-gray-500 uppercase tracking-widest font-bold">
                <span>Subtotal</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              
              {isLoggedIn && (
                <div className="flex justify-between text-[10px] text-pink-500 uppercase tracking-widest font-bold">
                  <span>Loyalty Discount (10%)</span>
                  <span>-${loyaltyDiscount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between text-[10px] text-gray-500 uppercase tracking-widest font-bold">
                <span>Shipping</span>
                <span>{shippingFee === 0 ? 'FREE' : `$${shippingFee.toFixed(2)}`}</span>
              </div>

              <div className="pt-6 border-t border-gray-200 flex justify-between items-end">
                <div>
                  <span className="text-[10px] uppercase text-gray-400 block mb-1 tracking-widest font-black">Total Amount</span>
                  <span className="text-3xl font-serif text-beauty-charcoal">${grandTotal.toFixed(2)}</span>
                </div>
                <button 
                  onClick={handleCheckoutClick}
                  className="px-10 py-5 bg-beauty-charcoal text-white text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-black shadow-lg hover:shadow-2xl transition-all duration-300 rounded-sm"
                >
                  Checkout
                </button>
              </div>

              {shippingFee > 0 && (
                <p className="text-[10px] text-center text-gray-400 italic mt-4">
                  Add ${(100 - cartTotal).toFixed(2)} more for free delivery.
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </>
  );
}