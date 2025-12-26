import { Routes, Route } from 'react-router-dom'; 
import { useState } from 'react';
import Navbar from './components/Navbar';
import ProductList from './pages/ProductList';
import Register from './pages/Register';
import UserProfileSettings from '././components/UserProfileSettings';
import ProductDetail from './pages/ProductDetail';
import Checkout from './pages/Checkout';
import UserDashboard from './pages/UserDashboard';
import CartSidebar from './components/CartSidebar'; 
import Login from './pages/Login';
import Footer from './components/Footer';
import Success from './pages/Success'; 
import CartPage from './pages/CartPage';
import AuthModal from './components/AuthModal';
import OrderHistoryPage from './pages/OrderHistoryPage';
import SocialAuthRedirect from './components/SocialAuthRedirect';
import ProtectedRoute from './components/ProtectedRoute';
import AdminDashboard from './pages/AdminDashboard';


const OrderSuccess = () => (
    <div className="min-h-[80vh] flex flex-col items-center justify-center bg-green-50">
        <CheckCircle size={64} className="text-green-500 mb-4" />
        <h1 className="text-4xl font-serif text-gray-800 mb-2">Order Placed Successfully!</h1>
        <p className="text-lg text-gray-600">Thank you for your purchase.</p>
        <a href="/dashboard" className="mt-8 text-sm font-bold text-[#f3a5b5] underline hover:text-black transition">Go to Dashboard</a>
    </div>
);


function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    /* flex-col and min-h-screen ensure the footer stays at the bottom */
    <div className="bg-brand-light min-h-screen flex flex-col">
      
      <Navbar
         onUserClick={() => setIsModalOpen(true)}
        onCartClick={() => setIsCartOpen(true)} />
      <CartSidebar isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      <AuthModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
            />

      {/* flex-grow pushes the footer down if the content is short */}
      <main className="flex-grow">
        <Routes>
          <Route ath="/admin-panel" element={ <ProtectedRoute requiredRole="admin"><AdminDashboard /> </ProtectedRoute>}/>
          <Route path="/" element={<ProductList />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>}/>
          <Route path="/order-success" element={<OrderSuccess />} />
          <Route path="/dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute> <UserProfileSettings /></ProtectedRoute>} />   
          <Route path="/login" element={<Login />} />
          <Route path ="/register" element={<Register/>} />
          <Route path="/orders" element={<ProtectedRoute><OrderHistoryPage /></ProtectedRoute>} />
          <Route path="/social-auth" element={<SocialAuthRedirect />} />
          <Route path="/success" element={<Success />} /> 
          <Route path="/cart" element={<CartPage />}/>
        </Routes>
      </main>

      <Footer /> 
    </div>
  );
}

export default App;