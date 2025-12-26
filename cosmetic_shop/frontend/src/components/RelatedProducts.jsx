import React, { useEffect, useState } from 'react';
import axios from 'axios';
import ProductCard from './ProductCard';

export default function RelatedProducts() {
  const [related, setRelated] = useState([]);

  useEffect(() => {
    // Basic logic: Fetch top 3 items to suggest
    axios.get('http://127.0.0.1:8000/api/products/')
      .then(res => {
        // Shuffle or filter based on your needs
        setRelated(res.data.slice(0, 3)); 
      });
  }, []);

  return (
    <div>
      <h2 className="font-serif text-2xl text-center mb-12 text-beauty-charcoal uppercase tracking-widest">
        Pairs well with
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
        {related.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}