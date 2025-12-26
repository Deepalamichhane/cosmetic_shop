// src/pages/UserDashboard.jsx

import React, { useContext, useState, useEffect } from 'react';
import { UserContext } from '../context/UserContext';
import { ShoppingBag, Settings, LogOut, Package, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
// NOTE: UserProfileSettings import is removed as it's used on the /settings page

export default function UserDashboard() {
 const { user, logout } = useContext(UserContext);
// Removed: const [orders, setOrders] = useState([]); to rely on the dedicated /orders page
const navigate = useNavigate();

// Removed: The entire useEffect block that fetched orders, 
// as this is now handled by OrderHistoryPage.jsx

if (!user) return null;

 return (
<div className="max-w-7xl mx-auto px-6 py-16 bg-white">

 {/* Header Section */}
 <div className="flex justify-between items-end mb-16 pb-8 border-b border-gray-50">
 <div>
 <h1 className="text-4xl font-serif text-gray-800 tracking-tight">Hello, {user?.first_name || user?.username || 'Glow Member'}</h1>
 <p className="text-gray-400 mt-2 italic font-light">Welcome to your personal beauty sanctuary.</p>
 </div>

{/* Logout Button */}
 <button 
 onClick={logout}
 className= "flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 hover:text-[#e894a4] transition-all"
 >
<LogOut size={16} /> Logout
 </button>
</div>
 

{/* Stats Grid */}
 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">

        {/* Loyalty Status Tile */}
 <div className="p-8 rounded-3xl bg-[#f3a5b5]/5 shadow-sm hover:shadow-xl transition-all group cursor-default">
 <Star className="text-[#e894a4] mb-4 group-hover:rotate-12 transition-transform" size={28} />
<h3 className="font-serif text-xl mb-1 text-gray-800">{user?.tier || 'Bronze'} Status</h3>
 <p className="text-[10px] uppercase font-bold text-[#e894a4] mb-4 tracking-widest">{user?.points || 0} Points Earned</p>
 <p className="text-xs text-gray-500 leading-relaxed">Enjoy your member-exclusive 10% discount on every order.</p>
 </div>

{/* Order History Tile (Fixed Navigation) */}
 <div 
            className="p-8 rounded-3xl bg-white shadow-sm hover:shadow-xl transition-all cursor-pointer"
            onClick={() => navigate('/orders')}
        >
 <Package className="text-gray-300 mb-4" size={28} />
 <h3 className="font-serif text-xl mb-2 text-gray-800">Order History</h3>
 <p className="text-xs text-gray-500 mb-6">Track or return your recent beauty hauls.</p>
 <button 
 className="text-[10px] uppercase tracking-widest font-black text-gray-700 border-b-2 border-gray-100 pb-1 hover:border-black transition-all"
 onClick={(e) => { e.stopPropagation(); navigate('/orders'); }}
 >
 View Orders
</button>
</div>

 {/* Account Details Tile (Fixed Navigation) */}
<div 
 className="p-8 rounded-3xl bg-white shadow-sm hover:shadow-xl transition-all cursor-pointer"
 onClick={() => navigate('/settings')}
 >
 <Settings className="text-gray-300 mb-4" size={28} />
 <h3 className="font-serif text-xl mb-2 text-gray-800">Account Details</h3>
 <p className="text-xs text-gray-500 mb-6">Manage your profile and shipping preferences.</p>
 <button 
 className="text-[10px] uppercase tracking-widest font-black text-gray-700 border-b-2 border-gray-200 pb-1 hover:border-black transition-all"
 onClick={(e) => { e.stopPropagation(); navigate('/settings'); }}
>
 Edit Profile
 </button>
</div>
 {/* Wishlist Tile */}
<div className="p-8 rounded-3xl bg-white shadow-sm hover:shadow-xl transition-all cursor-pointer">
 <ShoppingBag className="text-gray-300 mb-4" size={28} />
 <h3 className="font-serif text-xl mb-2 text-gray-800">My Wishlist</h3>
 <p className="text-xs text-gray-500 mb-6">Items you've saved for your next routine.</p>
 <button className="text-[10px] uppercase tracking-widest font-black text-gray-700 border-b-2 border-gray-200 pb-1 hover:border-black transition-all">View List</button>
</div>
 </div>
      
      {/* The Recent Orders Table is removed to keep the dashboard clean and delegate to /orders page */}
 </div>
 );
}