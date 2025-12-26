import React, { useEffect, useState, useContext } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { CartContext } from '../context/CartContext';
import { Minus, Plus } from 'lucide-react';
import ProductCard from '../components/ProductCard';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]); 
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('credit-card');
  const { addToCart } = useContext(CartContext);

  useEffect(() => {
    // Fetch Main Product
    axios.get(`http://127.0.0.1:8000/api/products/${id}/`)
      .then(res => setProduct(res.data))
      .catch(err => console.error(err));

    // Fetch Related Items - Updated to fetch more for the 6-item grid
    axios.get(`http://127.0.0.1:8000/api/products/${id}/related/`)
      .then(res => setRelated(res.data.slice(0, 6))) 
      .catch(err => console.error(err));
  }, [id]);

  if (!product) return <div className="h-screen flex items-center justify-center font-serif italic">Loading...</div>;

  const mainSku = product.skus[0];

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-16 mb-24">
        {/* Product Image with Shadow */}
        <div className="bg-white shadow-lg rounded-xl overflow-hidden aspect-[4/5]">
          <img 
            src={mainSku?.image || '/placeholder.png'} 
            className="w-full h-full object-contain p-4" 
            alt={product.name} 
          />
        </div>

        {/* Product Info Section */}
        <div className="flex flex-col">
          <h1 className="text-3xl font-bold text-gray-800 uppercase mb-2">{product.name}</h1>
          <p className="text-sm text-gray-400 mb-4">Description: {product.description}</p>
          <p className="text-4xl font-medium text-gray-900 mb-8">${mainSku?.price}</p>
          
          <button 
            onClick={() => addToCart(mainSku, quantity)}
            className="w-full bg-[#f3a5b5] text-white py-4 px-8 uppercase font-bold tracking-widest rounded-lg shadow-md hover:shadow-xl hover:bg-[#e894a4] transition-all mb-8"
          >
            Add to Bag
          </button>

          {/* Payment Options with Shadow */}
          <div className="bg-white shadow-md rounded-lg overflow-hidden mb-6">
            {['Credit Card', 'Paypal', 'Bank Transfer'].map((method) => (
              <label key={method} className="flex items-center justify-between p-4 border-b border-gray-50 last:border-b-0 cursor-pointer hover:bg-gray-50">
                <span className="text-xs uppercase text-gray-600 font-semibold">{method}</span>
                <input 
                  type="radio" 
                  name="payment" 
                  checked={paymentMethod === method.toLowerCase().replace(' ', '-')} 
                  onChange={() => setPaymentMethod(method.toLowerCase().replace(' ', '-'))}
                  className="accent-[#f3a5b5] w-4 h-4" 
                />
              </label>
            ))}
          </div>

          {/* Zip Code/Shipping Section */}
          <div className="flex gap-2">
            <input 
              type="text" 
              placeholder="Enter Zip Code" 
              className="flex-grow shadow-inner bg-gray-50 px-4 py-3 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f3a5b5]" 
            />
            <button className="bg-gray-800 text-white px-8 py-3 text-xs font-bold uppercase rounded-lg shadow-md hover:bg-black transition-colors">
              Check
            </button>
          </div>
        </div>
      </div>

      {/* NEW ITEMS SECTION - 6 ROW GRID */}
      <div className="border-t border-gray-100 pt-16">
        <h2 className="text-2xl font-bold text-gray-800 uppercase mb-12 text-center tracking-widest">
          Recommended for Your Routine
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
          {related.map(item => (
            <div key={item.id} className="flex flex-col items-center shadow-sm hover:shadow-md transition-shadow p-4 rounded-xl bg-white">
              <ProductCard product={item} />
              <button 
                onClick={() => addToCart(item.skus[0], 1)}
                className="mt-4 w-full py-2 bg-[#f3a5b5]/20 text-[#e894a4] text-[10px] font-bold uppercase rounded-md hover:bg-[#f3a5b5] hover:text-white transition-all"
              >
                + Quick Add
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}