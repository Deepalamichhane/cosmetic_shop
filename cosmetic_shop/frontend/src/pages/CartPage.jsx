import { useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { Link } from 'react-router-dom';
import RelatedProducts from '../components/RelatedProducts';

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity } = useContext(CartContext);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col lg:flex-row gap-12">
      <div className="flex-grow">
        <h1 className="text-3xl font-serif mb-8 uppercase tracking-widest">Your Shopping Bag</h1>
        {cart.map(item => (
          <div key={item.id} className="flex items-center justify-between border-b py-6">
            <img src={item.image} alt={item.name} className="w-24 h-24 object-cover" />
            <div className="flex-grow px-6">
              <h3 className="font-medium">{item.name}</h3>
              <p className="text-sm text-gray-500">${item.price}</p>
            </div>
            {/* Quantity and Remove buttons here */}
          </div>
        ))}
      </div>
      
      {/* Order Summary Sidebar */}
      <div className="w-full lg:w-80 bg-gray-50 p-8">
        <h2 className="text-xl mb-4">Summary</h2>
        <div className="flex justify-between font-bold text-lg mb-6">
          <span>Total</span>
          <span>${total.toFixed(2)}</span>
        </div>
        <Link to="/checkout" className="w-full bg-beauty-charcoal text-white block text-center py-3 uppercase tracking-widest">
          Checkout
        </Link>
      </div>

      {/* 2. Related Items Section */}
      <RelatedProducts currentItems={cart} />
    </div>
  );
}