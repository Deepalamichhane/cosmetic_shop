// src/context/CartContext.js

import { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { UserContext } from './UserContext'; // <-- Import UserContext to get user data and apiClient

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
    // --- CONTEXT IMPORTS ---
    const { user, apiClient, isLoggedIn } = useContext(UserContext);

    // --- CART STATE ---
    // The ID of the Cart object in the Django database (Crucial for Stripe)
    const [currentCartId, setCurrentCartId] = useState(null); 
    
    // The actual items in the cart (synced with DB for logged-in users)
    const [cartItems, setCartItems] = useState([]);
    const [loadingCart, setLoadingCart] = useState(true);

    // --- API & SYNCHRONIZATION LOGIC ---

    // 1. Fetch or Create Cart from Django
    const syncCartWithBackend = useCallback(async () => {
        setLoadingCart(true);
        if (!isLoggedIn) {
            // For guests, we still rely on session/local storage for now.
            // In a production app, you'd use a session ID in the header here.
            setCartItems(JSON.parse(localStorage.getItem('glow_cart') || '[]'));
            setLoadingCart(false);
            return;
        }

        try {
            // NOTE: Assuming Django has logic to find/create a cart tied to the user.
            // We fetch the user's cart (assuming it returns the Cart object or creates one)
            const res = await apiClient.get('api/cart/my_cart/'); // You need to add this 'my_cart' action in Django CartViewSet

            const backendCart = res.data;
            setCurrentCartId(backendCart.id);
            setCartItems(backendCart.items); // Assuming Django returns cart items structured appropriately

            // After successful sync, clear old local storage cart
            localStorage.removeItem('glow_cart');
        } catch (error) {
            console.error("Failed to sync cart with backend:", error);
            // If API fails, default to local cart data as a fallback
            setCartItems(JSON.parse(localStorage.getItem('glow_cart') || '[]'));
        } finally {
            setLoadingCart(false);
        }
    }, [isLoggedIn, apiClient]);

    // Effect: Sync cart whenever the user status changes (login/logout)
    useEffect(() => {
        syncCartWithBackend();
    }, [syncCartWithBackend]);


    // 2. Add/Update Item in Cart (Handles both local and API logic)
    const addToCart = async (productSku, qty) => {
        if (!isLoggedIn) {
            // Local storage logic (similar to your original code)
            setCartItems(prev => {
                const existing = prev.find(item => item.sku.id === productSku.id);
                if (existing) {
                    return prev.map(item => 
                        item.sku.id === productSku.id 
                        ? { ...item, quantity: item.quantity + qty } 
                        : item
                    ).filter(item => item.quantity > 0);
                }
                return [...prev, { sku: productSku, quantity: qty }];
            });
            // Also store to local storage instantly
            localStorage.setItem('glow_cart', JSON.stringify(cartItems)); 
            return;
        }

        // Authenticated API Logic
        try {
            // Call the Django action: /api/cart/{cart_id}/add_item/
            await apiClient.post(`api/cart/${currentCartId}/add_item/`, {
                sku_id: productSku.id,
                quantity: qty,
            });
            
            // Re-fetch cart to update the state with fresh data and ID
            syncCartWithBackend(); 
        } catch (error) {
            console.error("Failed to add item via API:", error);
            alert("Error adding item to cart.");
        }
    };
    
    // --- CALCULATIONS ---
    const cartTotal = cartItems.reduce((acc, item) => acc + (item.sku.price * item.quantity), 0);
    
    // Member Discount (Uses user details from UserContext)
    const loyaltyDiscount = user?.profile?.tier === 'Gold' ? cartTotal * 0.10 : 0;
    const finalTotal = cartTotal - loyaltyDiscount;

    // --- CONTEXT VALUE ---
    return (
        <CartContext.Provider value={{ 
            cart: cartItems, 
            addToCart, 
            // removeFromCart, // Need to implement API version
            // clearCart, // Need to implement API version
            cartTotal, 
            finalTotal,
            loyaltyDiscount,
            currentCartId, // <-- CRUCIAL FOR STRIPE CHECKOUT
            loadingCart,
        }}>
            {children}
        </CartContext.Provider>
    );
};