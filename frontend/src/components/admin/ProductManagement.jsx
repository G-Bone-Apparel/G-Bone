// D:\ecommerence ashia\project1\frontend\src\components\admin\ProductManagement.jsx
import React, { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../../firebase';
import { uploadToCloudinary } from '../../cloudinary';

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock: '',
    image: '',
    brand: ''
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "products"));
      const productsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setProducts(productsData);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }

      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB');
        return;
      }

      setImageFile(file);
      
      // Create preview
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    } else {
      // Clear file if user removes selection
      setImageFile(null);
      setImagePreview(editingProduct ? editingProduct.image : '');
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    
    if (!imageFile) {
      alert('Please select an image file');
      return;
    }

    setUploading(true);
    
    try {
      // Upload image to Cloudinary
      const imageUrl = await uploadToCloudinary(imageFile);

      await addDoc(collection(db, "products"), {
        ...formData,
        image: imageUrl,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        createdAt: new Date(),
        updatedAt: new Date()
      });

      setShowAddForm(false);
      resetForm();
      fetchProducts();
      alert('Product added successfully!');
    } catch (error) {
      console.error("Error adding product:", error);
      alert('Error adding product: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    setUploading(true);

    try {
      let imageUrl = formData.image;

      // Upload new image if selected
      if (imageFile) {
        imageUrl = await uploadToCloudinary(imageFile);
      }

      await updateDoc(doc(db, "products", editingProduct.id), {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        category: formData.category,
        brand: formData.brand,
        image: imageUrl,
        updatedAt: new Date()
      });

      setEditingProduct(null);
      resetForm();
      fetchProducts();
      alert('Product updated successfully!');
    } catch (error) {
      console.error("Error updating product:", error);
      alert('Error updating product: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteDoc(doc(db, "products", productId));
        fetchProducts();
        alert('Product deleted successfully!');
      } catch (error) {
        console.error("Error deleting product:", error);
        alert('Error deleting product: ' + error.message);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      category: '',
      stock: '',
      image: '',
      brand: ''
    });
    setImageFile(null);
    setImagePreview('');
  };

  const startEdit = (product) => {
    console.log('Starting edit for product:', product);
    setEditingProduct(product);
    setFormData({
      name: product.name || '',
      description: product.description || '',
      price: product.price?.toString() || '',
      category: product.category || '',
      stock: product.stock?.toString() || '',
      image: product.image || '',
      brand: product.brand || ''
    });
    setImagePreview(product.image || '');
    setImageFile(null); // Reset file when starting edit
  };

  // Filter products based on search and category
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Get unique categories
  const categories = ['all', ...new Set(products.map(product => product.category).filter(Boolean))];

  const truncateDescription = (description, maxLength = 100) => {
    if (!description) return 'No description available';
    return description.length > maxLength 
      ? description.substring(0, maxLength) + '...' 
      : description;
  };

  const getImageUrl = (image) => {
    return image || 'https://via.placeholder.com/300x200?text=No+Image';
  };

  const getStockStatus = (stock) => {
    const stockNum = parseInt(stock) || 0;
    if (stockNum === 0) return { text: 'Out of Stock', color: 'bg-red-100 text-red-800' };
    if (stockNum < 10) return { text: 'Low Stock', color: 'bg-yellow-100 text-yellow-800' };
    return { text: 'In Stock', color: 'bg-green-100 text-green-800' };
  };

  if (loading) {
    return (
      <div className="container mx-auto p-4">
        <div className="flex items-center justify-center min-h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading products...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Product Management</h1>
          <p className="text-gray-600 mt-2">Manage your product inventory and listings</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 flex items-center space-x-2 mt-4 lg:mt-0"
        >
          <span>➕</span>
          <span>Add New Product</span>
        </button>
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search products by name, brand, or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === 'all' ? 'All Categories' : category}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Add/Edit Form */}
      {(showAddForm || editingProduct) && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6 border border-gray-200">
          <h2 className="text-xl font-semibold mb-4">
            {editingProduct ? `Edit Product: ${editingProduct.name}` : 'Add New Product'}
          </h2>
          <form onSubmit={editingProduct ? handleUpdateProduct : handleAddProduct} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              name="name"
              placeholder="Product Name *"
              value={formData.name}
              onChange={handleInputChange}
              className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
            <input
              type="text"
              name="brand"
              placeholder="Brand *"
              value={formData.brand}
              onChange={handleInputChange}
              className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
            <textarea
              name="description"
              placeholder="Product Description *"
              value={formData.description}
              onChange={handleInputChange}
              className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 md:col-span-2"
              rows="3"
              required
            />
            <input
              type="number"
              name="price"
              placeholder="Price *"
              value={formData.price}
              onChange={handleInputChange}
              className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              step="0.01"
              min="0"
              required
            />
            <input
              type="number"
              name="stock"
              placeholder="Stock Quantity *"
              value={formData.stock}
              onChange={handleInputChange}
              className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              min="0"
              required
            />
            <input
              type="text"
              name="category"
              placeholder="Category *"
              value={formData.category}
              onChange={handleInputChange}
              className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
            
            {/* File Upload Input - FIXED */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Image {!editingProduct && '*'}
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full"
                required={!editingProduct} // Only required when adding new product
              />
              <p className="text-xs text-gray-500 mt-1">
                {editingProduct 
                  ? 'Select a new image to update, or keep the current one' 
                  : 'Supported formats: JPG, PNG, GIF. Max size: 5MB'
                }
              </p>
              
              {/* Image Preview */}
              {(imagePreview || (editingProduct && editingProduct.image)) && (
                <div className="mt-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    {editingProduct ? 'Current Image' : 'Preview'}:
                  </p>
                  <img 
                    src={imagePreview || editingProduct.image} 
                    alt="Preview" 
                    className="w-32 h-32 object-cover rounded-lg border border-gray-300"
                  />
                  {editingProduct && !imageFile && (
                    <p className="text-xs text-gray-500 mt-1">
                      Leave file empty to keep this image
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="md:col-span-2 flex gap-3">
              <button 
                type="submit" 
                disabled={uploading}
                className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 flex items-center space-x-2 flex-1 justify-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>{editingProduct ? 'Updating...' : 'Uploading...'}</span>
                  </>
                ) : (
                  <>
                    <span>💾</span>
                    <span>{editingProduct ? 'Update' : 'Add'} Product</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setEditingProduct(null);
                  resetForm();
                }}
                className="bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600 flex items-center space-x-2 flex-1 justify-center"
              >
                <span>❌</span>
                <span>Cancel</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Products Grid */}
      <div className="mb-4 flex justify-between items-center">
        <p className="text-gray-600">
          Showing {filteredProducts.length} of {products.length} products
        </p>
        {searchTerm && (
          <button
            onClick={() => setSearchTerm('')}
            className="text-blue-500 hover:text-blue-700 text-sm"
          >
            Clear search
          </button>
        )}
      </div>

      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <div className="text-gray-400 text-6xl mb-4">📦</div>
          <h3 className="text-lg font-semibold text-gray-600 mb-2">No products found</h3>
          <p className="text-gray-500 mb-6">
            {searchTerm || selectedCategory !== 'all' 
              ? 'Try adjusting your search or filter criteria.'
              : "You haven't added any products yet."
            }
          </p>
          <button
            onClick={() => setShowAddForm(true)}
            className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 inline-flex items-center space-x-2"
          >
            <span>➕</span>
            <span>Add Your First Product</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => {
            const stockStatus = getStockStatus(product.stock);
            return (
              <div key={product.id} className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow duration-300">
                <div className="relative">
                  <img 
                    src={getImageUrl(product.image)} 
                    alt={product.name || 'Product Image'} 
                    className="w-full h-48 object-cover"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
                    }}
                  />
                  <div className="absolute top-2 right-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${stockStatus.color}`}>
                      {stockStatus.text}
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-lg text-gray-900 flex-1">{product.name || 'Unnamed Product'}</h3>
                    <span className="text-lg font-bold text-blue-600 ml-2">
                      ${product.price || '0.00'}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm mb-2">{product.brand || 'No Brand'}</p>
                  <p className="text-gray-700 text-sm mb-4 line-clamp-2">
                    {truncateDescription(product.description, 80)}
                  </p>
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-sm text-gray-600">Stock: </span>
                      <span className={`font-semibold ${
                        (product.stock || 0) < 10 ? 'text-yellow-600' : 'text-green-600'
                      }`}>
                        {product.stock || 0}
                      </span>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => startEdit(product)}
                        className="bg-yellow-500 text-white px-3 py-2 rounded hover:bg-yellow-600 text-sm flex items-center space-x-1"
                        title="Edit Product"
                      >
                        <span>✏️</span>
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(product.id)}
                        className="bg-red-500 text-white px-3 py-2 rounded hover:bg-red-600 text-sm flex items-center space-x-1"
                        title="Delete Product"
                      >
                        <span>🗑️</span>
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ProductManagement;