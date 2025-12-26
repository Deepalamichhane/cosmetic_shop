import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useLocation, Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const location = useLocation();

  // Extract search term from URL
  const searchParams = new URLSearchParams(location.search);
  const currentSearch = searchParams.get('search') || '';

  useEffect(() => {
    // Fetch products based on the search query
    axios.get(`http://127.0.0.1:8000/api/products/?search=${currentSearch}`)
      .then(res => setProducts(res.data))
      .catch(err => console.error("Error fetching products:", err));
  }, [currentSearch]); // Only re-run when the search string changes

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-serif text-beauty-charcoal uppercase tracking-widest">
          {currentSearch ? `Results for: ${currentSearch}` : 'Curated Skincare'}
        </h1>
        
        {/* CLEAR SEARCH BUTTON */}
        {currentSearch && (
          <Link 
            to="/" 
            className="mt-4 inline-block text-xs uppercase tracking-widest text-beauty-rose border-b border-beauty-rose hover:text-beauty-charcoal hover:border-beauty-charcoal transition-all"
          >
            Clear Search & View All
          </Link>
        )}
      </div>
      
      {products.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-400 italic mb-6">We couldn't find any products matching your search.</p>
          <Link to="/" className="bg-beauty-charcoal text-white px-8 py-3 text-sm uppercase tracking-widest hover:bg-beauty-rose transition-colors">
            Back to Shop
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}