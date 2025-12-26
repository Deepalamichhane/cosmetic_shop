// src/components/StripePaymentForm.jsx

import React, { useState, useContext } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useNavigate } from 'react-router-dom';
import { UserContext } from '../context/UserContext';
import { CreditCard, Loader2, CheckCircle, AlertTriangle } from 'lucide-react';

// Configuration for Stripe Card Element styling
const CARD_ELEMENT_OPTIONS = {
    style: {
        base: {
            fontSize: '16px',
            color: '#32325d',
            '::placeholder': {
                color: '#aab7c4',
            },
            padding: '10px 12px',
        },
        invalid: {
            color: '#fa755a',
            iconColor: '#fa755a',
        },
    },
};

export default function StripePaymentForm({ totalAmount }) {
    const stripe = useStripe();
    const elements = useElements();
    const navigate = useNavigate();
    const { apiClient, token } = useContext(UserContext); // Use apiClient from UserContext
    
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState({ message: '', type: '' }); // type: success/error

    const handleSubmit = async (event) => {
        event.preventDefault();
        
        if (!stripe || !elements || !token) {
            setStatus({ message: 'Payment gateway not loaded.', type: 'error' });
            return;
        }

        setLoading(true);
        setStatus({ message: '', type: '' });

        try {
            // 1. Contact Django Backend to Create Payment Intent
            const response = await apiClient.post('api/create-payment-intent/', {
                amount: totalAmount * 100, // Stripe expects amount in cents
                // You can add shipping/cart details here if needed
            });
            const { client_secret, order_id } = response.data;

            if (!client_secret) {
                 throw new Error("Failed to get payment intent secret from server.");
            }

            // 2. Confirm the card payment using the Client Secret
            const paymentResult = await stripe.confirmCardPayment(client_secret, {
                payment_method: {
                    card: elements.getElement(CardElement),
                    billing_details: {
                        // Gather billing details if necessary
                        name: 'Test User', 
                    },
                },
            });

            if (paymentResult.error) {
                // Show error to customer
                setStatus({ message: paymentResult.error.message, type: 'error' });
            } else if (paymentResult.paymentIntent.status === 'succeeded') {
                // 3. Payment Succeeded: Notify Django to finalize the order
                await apiClient.post('api/finalize-order/', { 
                    order_id, 
                    payment_intent_id: paymentResult.paymentIntent.id 
                });
                
                setStatus({ message: 'Payment Successful! Redirecting...', type: 'success' });
                
                // Redirect to a success page after a short delay
                setTimeout(() => navigate('/order-success'), 1500); 
            } else {
                 setStatus({ message: 'Payment processing status unknown.', type: 'error' });
            }

        } catch (error) {
            console.error("Payment failed:", error);
            setStatus({ message: error.message || 'An unexpected error occurred during payment.', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <h3 className="text-xl font-serif text-gray-800 flex items-center gap-2 mb-4">
                <CreditCard size={20} className="text-[#f3a5b5]" /> Payment Details
            </h3>

            {/* Status Message Display */}
            {status.message && (
                <div className={`p-3 rounded-lg text-sm flex items-center ${
                    status.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                    {status.type === 'success' ? <CheckCircle size={16} className="mr-2" /> : <AlertTriangle size={16} className="mr-2" />}
                    {status.message}
                </div>
            )}

            {/* Stripe Card Element */}
            <div className="p-4 border border-gray-300 rounded-lg focus-within:border-[#f3a5b5] transition-all">
                <CardElement options={CARD_ELEMENT_OPTIONS} />
            </div>

            <button
                type="submit"
                disabled={!stripe || loading}
                className="w-full px-6 py-3 bg-[#f3a5b5] text-white font-semibold rounded-lg hover:bg-[#e894a4] transition flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {loading && <Loader2 size={18} className="animate-spin mr-2" />}
                {loading ? 'Processing...' : `Pay $${totalAmount.toFixed(2)}`}
            </button>
        </form>
    );
}