// src/pages/OrderHistoryPage.jsx

import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { UserContext } from '../context/UserContext';
import { Package, Clock, CheckCircle, Star, Search } from 'lucide-react';

const API_URL = 'http://127.0.0.1:8000/api/'; // Assuming 'api/orders/' is your endpoint

export default function OrderHistoryPage() {
    const { token, loading: userLoading } = useContext(UserContext);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (userLoading || !token) {
            if (!userLoading) setLoading(false);
            return;
        }

        const fetchOrders = async () => {
            setLoading(true);
            setError(null);
            try {
                const res = await axios.get(`${API_URL}orders/`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setOrders(res.data);
            } catch (err) {
                console.error("Error fetching orders:", err.response?.data || err.message);
                setError("Failed to load order history. Please try again.");
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, [token, userLoading]);

    if (loading) {
        return (
            <div className="min-h-[80vh] flex items-center justify-center">
                <p className="text-gray-600">Loading order history...</p>
            </div>
        );
    }
    
    if (error) {
        return (
            <div className="min-h-[80vh] flex items-center justify-center bg-red-50 p-6">
                <p className="text-red-700">{error}</p>
            </div>
        );
    }

    const OrderRow = ({ order }) => (
        <tr className="hover:bg-gray-50/30 transition-colors group">
            <td className="px-8 py-6 text-sm font-bold text-gray-700 tracking-tighter">#GLW-{order.id}</td>
            <td className="px-8 py-6 text-xs text-gray-400 font-medium">
                {new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </td>
            <td className="px-8 py-6">
                <span className={`inline-flex items-center gap-1.5 text-[9px] font-black uppercase px-3 py-1.5 rounded-full ${
                    order.status === 'Delivered' ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'
                }`}>
                    {order.status === 'Delivered' ? <CheckCircle size={10}/> : <Clock size={10}/>}
                    {order.status}
                </span>
            </td>
            <td className="px-8 py-6">
                <div className="flex items-center gap-1.5 text-[#e894a4] font-bold text-xs">
                    <Star size={12} fill="#f3a5b5" stroke="none"/> +{Math.round(order.total_amount)}
                </div>
            </td>
            <td className="px-8 py-6 text-sm font-black text-gray-800">${order.total_amount.toFixed(2)}</td>
            <td className="px-8 py-6 text-right">
                {/* 🚨 TODO: Link this button to a separate Order Detail page */}
                <button 
                    className="bg-gray-50 text-gray-500 hover:bg-black hover:text-white px-5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all shadow-sm"
                    onClick={() => console.log('View details for order:', order.id)}
                >
                    View Details
                </button>
            </td>
        </tr>
    );


    return (
        <div className="max-w-7xl mx-auto px-6 py-16 bg-white min-h-[80vh]">
            <header className="flex items-center justify-between mb-12 border-b pb-6">
                <h1 className="text-4xl font-serif text-gray-800 tracking-tight flex items-center gap-3">
                    <Package size={30} className="text-[#f3a5b5]"/> My Orders
                </h1>
                <div className="relative">
                    <input type="text" placeholder="Search orders..." className="pl-10 pr-4 py-2 border border-gray-200 rounded-full focus:ring-[#f3a5b5] focus:border-[#f3a5b5]"/>
                    <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"/>
                </div>
            </header>
            
            <div className="bg-white rounded-[2rem] shadow-2xl shadow-gray-200/50 overflow-hidden border border-gray-50">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-50">
                                <th className="px-8 py-4 text-[10px] uppercase tracking-widest font-black text-gray-400">Order Ref</th>
                                <th className="px-8 py-4 text-[10px] uppercase tracking-widest font-black text-gray-400">Date</th>
                                <th className="px-8 py-4 text-[10px] uppercase tracking-widest font-black text-gray-400">Status</th>
                                <th className="px-8 py-4 text-[10px] uppercase tracking-widest font-black text-gray-400">Rewards</th>
                                <th className="px-8 py-4 text-[10px] uppercase tracking-widest font-black text-gray-400">Total</th>
                                <th className="px-8 py-4 text-[10px] uppercase tracking-widest font-black text-gray-400 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {orders.length > 0 ? orders.map((order) => (
                                <OrderRow key={order.id} order={order} />
                            )) : (
                                <tr>
                                    <td colSpan="6" className="px-8 py-20 text-center">
                                        <p className="text-gray-400 italic font-serif text-lg mb-2">You haven't placed any orders yet.</p>
                                        <button className="text-[10px] font-black uppercase tracking-widest text-[#e894a4] underline hover:text-black transition">Start Shopping</button>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}