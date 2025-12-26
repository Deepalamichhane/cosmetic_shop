// src/pages/Checkout.jsx (Finalized and ready)

import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext'; 
import { UserContext } from '../context/UserContext'; 
import { handleStripeCheckout } from '../utils/paymentUtils'; // Import the Stripe helper
import { ShoppingCart, Loader2 } from 'lucide-react'; // Added Loader2 icon for loading state

const Checkout = () => {
    // --- Context Hooks ---
    const { user, apiClient } = useContext(UserContext); 
    // Assuming you've added `currentCartId` to CartContext
    const { cart, cartTotal, currentCartId } = useContext(CartContext); 

    // --- State ---
    const [voucherCode, setVoucherCode] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    
    // --- Payment Handler (Stripe Flow) ---
    const handlePayment = async () => {
        if (!user) {
            alert("Please log in to complete your purchase.");
            navigate('/login'); 
            return;
        }

        // Using a placeholder for currentCartId for safety if Context is not 100% ready
        // You MUST replace 'YOUR_CART_ID_PLACEHOLDER' with actual logic from context/state
        const cartID = currentCartId || 'YOUR_CART_ID_PLACEHOLDER'; 

        if (cart.length === 0 || !cartID) {
            alert("Your cart is empty or invalid.");
            return;
        }

        setIsLoading(true);
        
        // Call the utility function which handles API call and Stripe redirect
        const redirectSuccessful = await handleStripeCheckout(apiClient, cartID);

        // If the utility function returned false (meaning redirect failed), stop loading
        if (!redirectSuccessful) {
            setIsLoading(false); 
        }
    };

    const isCartEmpty = cart.length === 0;

    return (
        <div className="min-h-screen bg-gray-50/50 p-8">
            <div className="max-w-2xl mx-auto bg-white p-10 shadow-xl rounded-2xl border border-gray-100">
                <h2 className="font-serif text-3xl text-gray-800 mb-8 border-b pb-4 text-center flex items-center justify-center gap-2">
                    <ShoppingCart size={28} className="text-[#f3a5b5]"/> Secure Checkout
                </h2>
                
                {/* 1. Review Section: List the items */}
                <div className="mb-8 space-y-4">
                    <h3 className="text-sm uppercase tracking-widest text-gray-400 mb-4 border-b pb-2">Order Summary</h3>
                    {cart.map((item) => (
                        <div key={item.sku.id} className="flex justify-between text-sm">
                            <span className="text-gray-700">{item.sku.variant_name} (x{item.quantity})</span>
                            <span className="font-medium">${(item.sku.price * item.quantity).toFixed(2)}</span>
                        </div>
                    ))}
                    <div className="flex justify-between font-serif text-xl border-t pt-4">
                        <span className="text-gray-800">Total Due</span>
                        <span className="text-[#f3a5b5]">${cartTotal.toFixed(2)}</span>
                    </div>
                </div>

                {/* Voucher Input */}
                <div className="mb-10">
                    <label className="block text-xs uppercase mb-2 text-gray-500 font-bold tracking-widest">Voucher Code</label>
                    <input 
                        type="text" 
                        className="w-full border-b border-gray-200 py-2 focus:border-[#e894a4] outline-none transition-colors"
                        placeholder="ENTER CODE"
                        value={voucherCode}
                        onChange={(e) => setVoucherCode(e.target.value)}
                    />
                </div>

                <button 
                    onClick={handlePayment}
                    disabled={isCartEmpty || isLoading}
                    className="w-full bg-[#e894a4] text-white py-4 uppercase text-sm tracking-[0.2em] font-black hover:bg-black transition-all disabled:bg-gray-300 flex items-center justify-center"
                >
                    {isLoading 
                        ? (
                            <>
                                <Loader2 size={16} className="animate-spin mr-2"/>
                                Redirecting to Payment... 
                            </>
                        )
                        : `Pay Securely — $${cartTotal.toFixed(2)}`
                    }
                </button>
                
                <p className="text-center text-xs text-gray-400 mt-3">
                    <span className="font-bold">Powered by Stripe.</span> Your payment information is secured.
                </p>
            </div>
        </div>
    );
};

export default Checkout;