// D:\ecommerence ashia\project1\frontend\src\pages\Cart.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Cart = () => {
  const { currentUser } = useAuth();
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    console.log('Cart component mounted, current user:', currentUser); // Debug log
    
    if (currentUser) {
      const cart = JSON.parse(localStorage.getItem('cart') || '[]');
      console.log('Cart items from localStorage:', cart); // Debug log
      setCartItems(cart);
    }
  }, [currentUser]);

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) return;

    const updatedCart = cartItems.map(item =>
      item.id === productId ? { ...item, quantity: newQuantity } : item
    );
    setCartItems(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
    console.log('Cart updated:', updatedCart); // Debug log
  };

  const removeItem = (productId) => {
    const updatedCart = cartItems.filter(item => item.id !== productId);
    setCartItems(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
    console.log('Item removed, cart:', updatedCart); // Debug log
  };

  const getTotalPrice = () => {
    const total = cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
    console.log('Calculated total:', total); // Debug log
    return total;
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('cart');
    console.log('Cart cleared'); // Debug log
  };

  if (!currentUser) {
    return (
      <div className="container mx-auto p-4 text-center">
        <h1 className="text-3xl font-bold mb-6">Shopping Cart</h1>
        <p>Please login to view your cart.</p>
        <Link to="/login" className="text-blue-600 hover:underline">Login here</Link>
      </div>
    );
  }

  console.log('Rendering cart with items:', cartItems); // Debug log

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Shopping Cart</h1>
        {cartItems.length > 0 && (
          <button
            onClick={clearCart}
            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
          >
            Clear Cart
          </button>
        )}
      </div>
      
      {cartItems.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-lg mb-4">Your cart is empty</p>
          <Link to="/products" className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            {cartItems.map((item) => (
              <div key={item.id} className="bg-white p-4 rounded-lg shadow-md mb-4">
                <div className="flex items-center space-x-4">
                  <img 
                    src={item.image} 
                    alt={item.name}
                    className="w-20 h-20 object-cover rounded"
                  />
                  <div className="flex-grow">
                    <h3 className="font-semibold">{item.name}</h3>
                    <p className="text-gray-600">${item.price}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="bg-gray-200 px-3 py-1 rounded hover:bg-gray-300"
                    >
                      -
                    </button>
                    <span className="font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="bg-gray-200 px-3 py-1 rounded hover:bg-gray-300"
                    >
                      +
                    </button>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-red-500 hover:text-red-700 text-sm mt-1"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
<div className="bg-white p-6 rounded-lg shadow-md h-fit">
  <h3 className="text-xl font-semibold mb-4">Order Summary</h3>
  <div className="space-y-2 mb-4">
    <div className="flex justify-between">
      <span>Products:</span>
      <span>${getTotalPrice().toFixed(2)}</span>
    </div>
    <div className="flex justify-between">
      <span>Shipping:</span>
      <span>10$</span>
    </div>
    <hr />
    <div className="flex justify-between font-semibold text-lg">
      <span>Total:</span>
      <span>${(getTotalPrice() + 10).toFixed(2)}</span>
    </div>
  </div>
  <Link
    to="/checkout"
    className="w-full bg-green-500 text-white py-3 rounded-lg text-center block hover:bg-green-600"
  >
    Proceed to Checkout
  </Link>
</div>

        </div>
      )}
    </div>
  );
};

export default Cart;