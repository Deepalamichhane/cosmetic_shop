

import { loadStripe } from '@stripe/stripe-js';

// Get your Publishable Key from settings.py and paste it here
// WARNING: This is safe to expose in the frontend
const STRIPE_PUBLIC_KEY = 'pk_test_************************'; 
const stripePromise = loadStripe(STRIPE_PUBLIC_KEY);

/**
 * Initiates the Stripe checkout process.
 * @param {object} apiClient - The authenticated axios instance from UserContext.
 * @param {number} cartId - The ID of the cart to checkout.
 */
export const handleStripeCheckout = async (apiClient, cartId) => {
    try {
        // 1. Call your Django endpoint to create the Stripe Checkout Session
        const response = await apiClient.post('api/payment/create_checkout_session/', {
            cart_id: cartId,
        });

        const { sessionId } = response.data;
        
        // 2. Redirect to Stripe Checkout Page
        const stripe = await stripePromise;
        
        const { error } = await stripe.redirectToCheckout({
            sessionId: sessionId,
        });

        if (error) {
            console.error("Stripe Checkout Error:", error.message);
            // Handle error (e.g., show an error message to the user)
            alert(`Payment failed: ${error.message}`);
        }
        
    } catch (error) {
        console.error("Backend Error creating session:", error.response ? error.response.data : error.message);
        alert("Could not start payment. Please ensure your cart is valid and you are logged in.");
    }
};