import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { CartContext } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { addToCart } = useContext(CartContext);

  return (
    <div className="group relative bg-white rounded-xl transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl shadow-md overflow-hidden flex flex-col h-full">
      {/* Product Image Link */}
      <Link to={`/product/${product.id}`} className="block overflow-hidden aspect-[4/5] bg-gray-50">
        <img 
          src={product.skus[0]?.image || '/placeholder.png'} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
          alt={product.name} 
        />
      </Link>

      {/* Product Details */}
      <div className="p-6 text-center flex flex-col flex-grow">
        <h3 className="font-serif text-lg text-gray-800 mb-1 group-hover:text-[#e894a4] transition-colors">
          {product.name}
        </h3>
        <p className="text-gray-500 font-medium mb-6">
          ${product.skus[0]?.price}
        </p>

        {/* Action Button */}
        <button 
          onClick={() => addToCart(product.skus[0], 1)}
          className="mt-auto w-full py-3 px-4 border border-gray-200 text-[10px] uppercase tracking-[0.2em] font-bold text-gray-600 hover:bg-black hover:text-white hover:border-black transition-all duration-300"
        >
          Add to Bag
        </button>
      </div>
    </div>
  );
}