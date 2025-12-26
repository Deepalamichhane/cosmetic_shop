// src/pages/Success.js

import React, { useEffect, useContext, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { UserContext } from '../context/UserContext';
import { CartContext } from '../context/CartContext'; // To clear the cart on success

const Success = () => {
    const { apiClient, user, fetchUserProfile } = useContext(UserContext);
    const { clearCart, currentCartId } = useContext(CartContext); 
    
    const [searchParams] = useSearchParams();
    const sessionId = searchParams.get('session_id');
    
    const [status, setStatus] = useState('Verifying payment and finalizing order...');
    const [orderData, setOrderData] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const finalizeOrder = async () => {
            if (!sessionId || !currentCartId || !user) {
                setStatus('Error: Missing payment or user details. Returning to cart.');
                setTimeout(() => navigate('/cart'), 3000);
                return;
            }

            try {
                // 1. Call the secure backend endpoint for verification
                const response = await apiClient.post('api/payment/verify-payment/', {
                    session_id: sessionId,
                    cart_id: currentCartId,
                });

                if (response.status === 200) {
                    setOrderData(response.data);
                    setStatus('Success! Your order has been placed.');
                    
                    // 2. Clear frontend state and refresh user data (for loyalty points)
                    clearCart(); 
                    fetchUserProfile(apiClient.defaults.headers.common['Authorization'].split(' ')[1]); // Refresh profile data
                }
            } catch (error) {
                console.error("Order finalization failed:", error);
                setStatus('Payment verification failed. Please check your order history.');
                // Redirect user to a failure/help page
                setTimeout(() => navigate('/cart'), 5000);
            }
        };

        if (sessionId && user) {
            finalizeOrder();
        }
    }, [sessionId, currentCartId, user, apiClient, clearCart, fetchUserProfile, navigate]);

    if (!user) {
        return <div className="text-center p-20">Please wait, logging in...</div>;
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-brand-light p-8">
            <div className="max-w-xl mx-auto bg-white p-10 shadow-lg rounded-xl text-center">
                <svg className="w-16 h-16 mx-auto text-green-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h1 className="font-serif text-3xl text-text-main mb-2">Order Status</h1>
                <p className="text-gray-600 mb-6">{status}</p>

                {orderData && (
                    <div className="mt-8 p-6 bg-gray-50 border rounded-lg">
                        <p className="text-lg font-bold text-green-600">Payment Confirmed!</p>
                        <p className="text-sm mt-2">Order ID: **{orderData.id}**</p>
                        <p className="text-sm">Total Paid: **${parseFloat(orderData.total_amount).toFixed(2)}**</p>
                        <button 
                            onClick={() => navigate('/dashboard')}
                            className="mt-4 bg-[#e894a4] text-white py-2 px-4 rounded hover:bg-[#d67b8d] transition-all"
                        >
                            View Order History
                        </button>
                    </div>
                )}
                {!orderData && <p className="text-xs text-gray-500">Do not refresh this page.</p>}
            </div>
        </div>
    );
};

export default Success;