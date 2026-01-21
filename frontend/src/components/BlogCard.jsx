// src/components/BlogCard.jsx
import React from 'react';
import { Link } from 'react-router-dom';

const BlogCard = React.memo(({ blog, index }) => (
  <article className="group bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 animate-fade-in-up overflow-hidden border border-gray-100"
           style={{ animationDelay: `${index * 150}ms` }}>
    <div className="relative overflow-hidden">
      <img 
        src={blog.image || 'https://images.unsplash.com/photo-1582418702059-97ebafb35d09?w=400&h=250&fit=crop'} 
        alt={blog.title}
        className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
        loading="lazy"
      />
    </div>
    <div className="p-6">
      <h3 className="font-['Poppins'] font-semibold text-xl text-gray-900 mb-3 leading-tight line-clamp-2">
        {blog.title}
      </h3>
      <p className="text-gray-600 font-['Inter'] text-sm mb-4 leading-relaxed line-clamp-3">
        {blog.content?.substring(0, 120)}...
      </p>
      <div className="flex justify-between items-center pt-4 border-t border-gray-100">
        <Link 
          to={`/blog/${blog.id}`}
          className="text-[#8B4513] hover:text-[#654321] font-['Inter'] font-medium flex items-center gap-2 transition-all duration-300 group-hover:gap-3"
        >
          Read More
        </Link>
      </div>
    </div>
  </article>
));

export default BlogCard;