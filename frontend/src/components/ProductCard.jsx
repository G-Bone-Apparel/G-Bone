// src/components/ProductCard.jsx
import React from 'react';
import { Link } from 'react-router-dom';

const ProductCard = React.memo(({ product, index }) => (
  <div className="group bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 animate-fade-in-up overflow-hidden"
       style={{ animationDelay: `${index * 100}ms` }}>
    <div className="relative overflow-hidden">
      <div className="absolute top-4 left-4 z-10">
        <span className="bg-gradient-to-r from-[#8B4513] to-[#654321] text-white px-3 py-1 rounded-full text-sm font-medium">
          Premium
        </span>
      </div>
      <img 
        src={product.image || 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&h=500&fit=crop'} 
        alt={product.name}
        className="w-full h-80 object-cover group-hover:scale-110 transition-transform duration-500"
        loading="lazy"
      />
    </div>
    <div className="p-6">
      <h3 className="font-['Poppins'] font-semibold text-xl text-gray-900 mb-3 line-clamp-1">
        {product.name}
      </h3>
      <p className="text-gray-600 font-['Inter'] text-sm mb-4 leading-relaxed line-clamp-2">
        {product.description?.substring(0, 100)}...
      </p>
      <div className="flex justify-between items-center">
        <span className="font-['Poppins'] font-bold text-2xl text-[#8B4513]">
          ${product.price}
        </span>
        <Link 
          to={`/product/${product.id}`}
          className="bg-gradient-to-r from-[#8B4513] to-[#654321] text-white px-6 py-3 rounded-xl hover:from-[#654321] hover:to-[#8B4513] transition-all duration-300 font-['Inter'] font-medium"
        >
          View Details
        </Link>
      </div>
    </div>
  </div>
));

export default ProductCard;