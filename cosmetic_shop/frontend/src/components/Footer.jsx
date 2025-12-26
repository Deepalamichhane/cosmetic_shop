import React, { useState } from 'react';
import axios from 'axios';

const Footer = () => {
  const [email, setEmail] = useState('');

  const handleSubscribe = async () => {
    if (!email) {
      alert("Please enter a valid email address.");
      return;
    }

    try {
      await axios.post('http://127.0.0.1:8000/api/newsletter/', { email: email });
      alert("Thank you for subscribing!");
      setEmail('');
    } catch (error) {
      console.error("Subscription error:", error);
      alert("There was an error subscribing. Please try again later.");
    }
  };

  return (
    <>
      {/* Newsletter Section */}
      <section className="bg-[#2d2d2d] text-white py-12 px-6 text-center shadow-inner">
        <h2 className="text-2xl uppercase tracking-widest mb-2 font-serif">
          Want to stay updated with our latest news?
        </h2>
        <p className="mb-6 opacity-80 italic">
          Subscribe to our newsletter and be the first to know about new arrivals and exclusive offers!
        </p>
        <div className="flex max-w-md mx-auto border-b border-[#f5c6cb] pb-2">
          <input 
            type="email" 
            placeholder="Your Email Address" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="bg-transparent flex-grow outline-none px-2 text-white placeholder-gray-400" 
          />
          <button 
            onClick={handleSubscribe}
            className="bg-[#f5c6cb] text-[#2d2d2d] px-8 py-2 rounded-full font-bold hover:bg-white transition-all duration-300 shadow-md hover:shadow-lg"
          >
            Subscribe
          </button>
        </div>
      </section>

      {/* Main Footer */}
      <footer className="bg-[#f8d7da] text-[#4a4a4a] py-12 border-t border-[#f5c6cb]">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-10 text-sm">
          
          {/* Social Media & Physical Store */}
          <div className="space-y-6">
            <div>
              <h3 className="font-bold text-lg mb-4 uppercase tracking-wider">Follow Us</h3>
              <div className="flex space-x-6 text-xl">
                <a href="#" className="hover:text-white transition-colors">Facebook</a>
                <a href="#" className="hover:text-white transition-colors">Instagram</a>
                <a href="#" className="hover:text-white transition-colors">WhatsApp</a>
              </div>
            </div>
            <div>
              <h3 className="font-bold mb-2 uppercase tracking-wider">Our Boutique</h3>
              <p>999 Beauty Street, Suite 100</p>
              <p>Beverly Hills, CA 90210</p>
            </div>
          </div>

          {/* Categories Section */}
          <div>
            <h3 className="font-bold text-lg mb-4 uppercase tracking-wider">Shop Categories</h3>
            <ul className="space-y-2 opacity-80">
              <li className="hover:text-white cursor-pointer transition-colors">Skincare</li>
              <li className="hover:text-white cursor-pointer transition-colors">Eyeshadows</li>
              <li className="hover:text-white cursor-pointer transition-colors">Lashes</li>
              <li className="hover:text-white cursor-pointer transition-colors">Blush & Bronzer</li>
              <li className="hover:text-white cursor-pointer transition-colors">Highlighters</li>
              <li className="hover:text-white cursor-pointer transition-colors">Lipstick</li>
              <li className="hover:text-white cursor-pointer transition-colors">Brushes</li>
              <li className="hover:text-white cursor-pointer transition-colors">Foundation</li>
              <li className="hover:text-white cursor-pointer transition-colors">Haircare</li>
            </ul>
          </div>

          {/* Partners Section */}
          <div>
            <h3 className="font-bold text-lg mb-4 uppercase tracking-wider">Partner Brands</h3>
            <ul className="space-y-2 opacity-80">
              <li className="hover:text-white cursor-pointer transition-colors">Ruby Rose</li>
              <li className="hover:text-white cursor-pointer transition-colors">Glow Recipe</li>
              <li className="hover:text-white cursor-pointer transition-colors">Fenty Beauty</li>
              <li className="hover:text-white cursor-pointer transition-colors">The Ordinary</li>
              <li className="hover:text-white cursor-pointer transition-colors">Glossier</li>
            </ul>
          </div>

          {/* Payment Section */}
          <div>
            <h3 className="font-bold text-lg mb-4 uppercase tracking-wider">Secure Payments</h3>
            <div className="bg-white p-3 rounded-xl inline-block shadow-md hover:shadow-lg transition-shadow duration-300">
               <img 
                 src="https://via.placeholder.com/200x50?text=Accepted+Cards" 
                 alt="Payment Methods" 
                 className="mix-blend-multiply"
               />
            </div>
            <p className="mt-4 text-[10px] opacity-60 italic leading-tight">
              All transactions are encrypted and 100% secure.
            </p>
          </div>
        </div>

        <div className="text-center mt-12 pt-6 border-t border-[#f5c6cb] text-xs opacity-70">
          Copyright © Ana Carolina. 2025. All rights reserved.
        </div>
      </footer>
    </>
  );
};

export default Footer;