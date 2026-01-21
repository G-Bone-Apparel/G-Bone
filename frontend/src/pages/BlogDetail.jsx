// D:\ecommerence ashia\project1\frontend\src\pages\BlogDetail.jsx
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';

const BlogDetail = () => {
  const { id } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBlog();
  }, [id]);

  const fetchBlog = async () => {
    try {
      const docRef = doc(db, "blogs", id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setBlog({ id: docSnap.id, ...docSnap.data() });
      }
    } catch (error) {
      console.error("Error fetching blog:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-8">Loading blog...</div>;
  if (!blog) return <div className="text-center py-8">Blog not found.</div>;

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <article className="bg-white rounded-lg shadow-md overflow-hidden">
        <img 
          src={blog.image || 'https://via.placeholder.com/800x400'} 
          alt={blog.title}
          className="w-full h-64 object-cover"
        />
        <div className="p-8">
          <h1 className="text-4xl font-bold mb-4">{blog.title}</h1>
          <div className="flex items-center space-x-4 mb-6 text-gray-600">
            <span>By {blog.author}</span>
            <span>•</span>
            <span>{blog.createdAt?.toDate().toLocaleDateString()}</span>
            <span>•</span>
            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm">
              {blog.category}
            </span>
          </div>
          <div className="prose max-w-none">
            {blog.content.split('\n').map((paragraph, index) => (
              <p key={index} className="mb-4 text-gray-700 leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </article>
    </div>
  );
};

export default BlogDetail;