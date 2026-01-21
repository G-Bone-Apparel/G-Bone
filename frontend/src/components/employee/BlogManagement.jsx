// src/components/employee/BlogManagement.jsx
import React, { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, where } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../contexts/AuthContext';

const BlogManagement = () => {
  const { currentUser } = useAuth();
  const [blogs, setBlogs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    image: '',
    category: '',
    author: ''
  });

  useEffect(() => {
    if (currentUser) fetchBlogs();
  }, [currentUser]);

  // Fetch only blogs created by the logged-in employee
  const fetchBlogs = async () => {
    try {
      if (!currentUser) return;
      const q = query(collection(db, "blogs"), where("authorId", "==", currentUser.uid));
      const querySnapshot = await getDocs(q);
      const blogsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setBlogs(blogsData);
    } catch (error) {
      console.error("Error fetching blogs:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const blogData = {
        ...formData,
        author: currentUser.email,
        authorId: currentUser.uid, // 🔑 link blog to employee
        createdAt: editingBlog ? editingBlog.createdAt : new Date(),
        updatedAt: new Date()
      };

      if (editingBlog) {
        await updateDoc(doc(db, "blogs", editingBlog.id), blogData);
      } else {
        await addDoc(collection(db, "blogs"), blogData);
      }

      setShowForm(false);
      setEditingBlog(null);
      setFormData({ title: '', content: '', image: '', category: '', author: '' });
      fetchBlogs();
      alert('Blog saved successfully!');
    } catch (error) {
      console.error("Error saving blog:", error);
    }
  };

  const deleteBlog = async (blogId) => {
    if (window.confirm('Are you sure you want to delete this blog?')) {
      try {
        await deleteDoc(doc(db, "blogs", blogId));
        fetchBlogs();
        alert('Blog deleted successfully!');
      } catch (error) {
        console.error("Error deleting blog:", error);
      }
    }
  };

  const startEdit = (blog) => {
    setEditingBlog(blog);
    setFormData({
      title: blog.title,
      content: blog.content,
      image: blog.image,
      category: blog.category,
      author: blog.author
    });
    setShowForm(true);
  };

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">My Blogs</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Add New Blog
        </button>
      </div>

      {/* Blog Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-xl font-semibold mb-4">
            {editingBlog ? 'Edit Blog' : 'Add New Blog'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              placeholder="Blog Title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full p-2 border rounded"
              required
            />
            <textarea
              placeholder="Blog Content"
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              className="w-full p-2 border rounded"
              rows="6"
              required
            />
            <input
              type="url"
              placeholder="Image URL"
              value={formData.image}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              className="w-full p-2 border rounded"
            />
            <input
              type="text"
              placeholder="Category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full p-2 border rounded"
              required
            />
            <div className="flex space-x-2">
              <button type="submit" className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600">
                {editingBlog ? 'Update' : 'Publish'} Blog
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingBlog(null);
                  setFormData({ title: '', content: '', image: '', category: '', author: '' });
                }}
                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Blogs List */}
      {blogs.length === 0 ? (
        <p className="text-gray-600">You haven’t written any blogs yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {blogs.map((blog) => (
            <div key={blog.id} className="bg-white rounded-lg shadow-md overflow-hidden">
              <img
                src={blog.image || 'https://via.placeholder.com/400x200'}
                alt={blog.title}
                className="w-full h-48 object-cover"
              />
              <div className="p-4">
                <h3 className="font-semibold text-lg mb-2">{blog.title}</h3>
                <p className="text-gray-600 text-sm mb-2">Category: {blog.category}</p>
                <p className="text-gray-700 mb-4">{blog.content.substring(0, 150)}...</p>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">
                    By {blog.author} • {blog.createdAt?.toDate().toLocaleDateString()}
                  </span>
                  <div className="space-x-2">
                    <button
                      onClick={() => startEdit(blog)}
                      className="bg-yellow-500 text-white px-3 py-1 rounded text-sm hover:bg-yellow-600"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteBlog(blog.id)}
                      className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BlogManagement;
