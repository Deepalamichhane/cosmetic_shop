// src/pages/AdminDashboard.jsx (Finalized)

import React, { useState } from 'react';
import { LayoutDashboard, Users, ShoppingBag, Package, Settings2 } from 'lucide-react';
// These three imports are your functional components!
import ProductManager from '../components/admin/ProductManager'; 
import OrderManager from '../components/admin/OrderManager'; 
import UserManager from '../components/admin/UserManager'; 


// --- 1. Dashboard Overview (The only necessary dummy/placeholder component) ---
const DashboardOverview = () => (
    <div className="p-10 bg-white rounded-xl shadow-inner min-h-[50vh]">
        <h3 className="text-2xl font-serif text-gray-700 mb-4">Overview</h3>
        <p className="text-gray-500">Welcome to the Admin Portal. This area displays critical metrics like recent sales, top products, and pending orders.</p>
    </div>
);

// --- 2. The TABS Array (Integrating the functional components) ---
const TABS = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, component: DashboardOverview },
    // 🚨 FIX 1: Use the imported ProductManager component
    { id: 'products', label: 'Products', icon: ShoppingBag, component: ProductManager },
    // 🚨 FIX 2: Use the imported OrderManager component
    { id: 'orders', label: 'Orders', icon: Package, component: OrderManager },
    // 🚨 FIX 3: Use the imported UserManager component
    { id: 'users', label: 'Users', icon: Users, component: UserManager },
    // Placeholder for future development
    { id: 'settings', label: 'Settings', icon: Settings2, component: null }, 
];

export default function AdminDashboard() {
    // State to manage which tab is currently active
    const [activeTab, setActiveTab] = useState(TABS[0].id);
    
    // Find the component to render for the active tab
    const ActiveComponent = TABS.find(tab => tab.id === activeTab)?.component || null;

    return (
        <div className="max-w-7xl mx-auto px-6 py-16 bg-gray-50 min-h-[90vh]">
            <header className="mb-12">
                <h1 className="text-4xl font-serif text-gray-800 tracking-tight">Admin Control Panel</h1>
                <p className="text-gray-500 mt-2">Manage all aspects of the Glow E-commerce Platform.</p>
            </header>

            <div className="flex flex-col md:flex-row gap-8">
                {/* Sidebar Navigation */}
                <div className="w-full md:w-64 flex-shrink-0 bg-white p-6 rounded-xl shadow-lg border border-gray-100 h-fit">
                    <h2 className="text-sm font-black uppercase tracking-widest text-[#e894a4] mb-4 pb-2 border-b border-gray-50">Navigation</h2>
                    <nav className="space-y-2">
                        {TABS.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold transition-colors 
                                    ${activeTab === tab.id 
                                        ? 'bg-[#f3a5b5] text-white shadow-md' 
                                        : 'text-gray-600 hover:bg-gray-100'
                                    }`
                                }
                            >
                                <tab.icon size={18} />
                                {tab.label}
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Content Area */}
                <div className="flex-grow">
                    {ActiveComponent ? <ActiveComponent /> : (
                        <div className="p-10 bg-white rounded-xl shadow-inner min-h-[50vh] flex items-center justify-center">
                            <p className="text-gray-500">Content for the selected tab will appear here.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}