// D:\ecommerence ashia\project1\frontend\src\pages\Checkout.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/api';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import StripePaymentForm from '../components/StripePaymentForm';
import { paymentService } from '../services/paymentService';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const Checkout = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [clientSecret, setClientSecret] = useState('');
  const [paymentIntentId, setPaymentIntentId] = useState('');
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    customerAddress: '',
    paymentMethod: 'card',
    deliveryInstructions: ''
  });

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    console.log('Cart items on checkout:', cart); // Debug log
    
    if (cart.length === 0) {
      navigate('/cart');
      return;
    }
    setCartItems(cart);

    // Pre-fill user data
    setFormData(prev => ({
      ...prev,
      customerName: currentUser.displayName || 'Customer',
      customerEmail: currentUser.email || ''
    }));
  }, [currentUser, navigate]);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const calculateTotals = () => {
    const subtotal = cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
    const shipping = 10;
    const tax = subtotal * 0.1;
    const total = subtotal + shipping;
    
    return { subtotal, shipping, tax, total };
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    console.log('🔵 handleSubmitOrder called - Payment method:', formData.paymentMethod);

    if (formData.paymentMethod === 'card' && !clientSecret) {
      console.log('💳 Card payment selected, creating payment intent...');
      setLoading(true);
      try {
        const { total } = calculateTotals();
        
        const paymentData = {
          amount: total,
          currency: 'usd',
          userId: currentUser?.uid || 'guest',
          orderItems: cartItems,
          shippingDetails: {
            customerName: formData.customerName,
            customerEmail: formData.customerEmail,
            customerPhone: formData.customerPhone,
            customerAddress: formData.customerAddress,
          },
        };

        const response = await paymentService.createPaymentIntent(paymentData);
        setClientSecret(response.clientSecret);
        setPaymentIntentId(response.paymentIntentId);
        setShowPaymentForm(true);
      } catch (error) {
        console.error('Error creating payment intent:', error);
        alert('Failed to initialize payment. Please try again.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (formData.paymentMethod === 'cash') {
      console.log('💵 Cash on delivery selected, creating order...');
      setLoading(true);
      try {
        const { subtotal, shipping, tax, total } = calculateTotals();
        
        const orderData = {
          ...formData,
          items: cartItems,
          totalAmount: total,
          subtotal,
          shipping,
          tax
        };
        console.log('📤 Sending order data to API:', orderData);
        const result = await apiService.createOrder(orderData);
        console.log('📥 Order created successfully:', result);
        
        if (result.id) {
          localStorage.removeItem('cart');
          setCartItems([]);
          setOrderSuccess(true);
          
          setTimeout(() => {
            navigate('/user/orders');
          }, 3000);
        }
      } catch (error) {
        console.error('Error creating order:', error);
        alert('Failed to create order. Please try again. Error: ' + error.message);
      } finally {
        setLoading(false);
      }
    }
  };

  const handlePaymentSuccess = async (paymentIntent) => {
    console.log('✅ handlePaymentSuccess called with:', paymentIntent);
    setLoading(true);
    try {
      const { subtotal, shipping, tax, total } = calculateTotals();
      
      console.log('📦 Creating order with payment:', paymentIntent.id);
      
      const orderData = {
        ...formData,
        items: cartItems,
        totalAmount: total,
        subtotal,
        shipping,
        tax,
        paymentMethod: 'card',
        stripePaymentIntentId: paymentIntent.id,
        paymentStatus: 'paid',
      };

      console.log('📤 Sending order data:', orderData);
      const result = await apiService.createOrder(orderData);
      
      console.log('📥 Order result:', result);
      
      if (result.id) {
        console.log('✅ Order created successfully, clearing cart...');
        localStorage.removeItem('cart');
        setCartItems([]);
        setOrderSuccess(true);
        
        setTimeout(() => {
          navigate('/user/orders');
        }, 3000);
      }
    } catch (error) {
      console.error('❌ Error creating order after payment:', error);
      alert('Payment successful but order creation failed. Please contact support.');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentError = (error) => {
    console.error('❌ handlePaymentError called with:', error);
    setShowPaymentForm(false);
    setClientSecret('');
  };

  const { subtotal, shipping, tax, total } = calculateTotals();

  if (orderSuccess) {
    return (
      <div className="container mx-auto p-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-6">
            <h2 className="text-2xl font-bold mb-2">Order Placed Successfully!</h2>
            <p>Thank you for your order. You will receive a confirmation email shortly.</p>
            <p>Redirecting to your orders...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Checkout</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Checkout Form */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Shipping Information</h2>
          <form onSubmit={handleSubmitOrder}>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="customerName"
                    value={formData.customerName}
                    onChange={handleInputChange}
                    className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    name="customerPhone"
                    value={formData.customerPhone}
                    onChange={handleInputChange}
                    className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  name="customerEmail"
                  value={formData.customerEmail}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Delivery Address *
                </label>
                <textarea
                  name="customerAddress"
                  value={formData.customerAddress}
                  onChange={handleInputChange}
                  rows="3"
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Street address, city, state, zip code"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Delivery Instructions (Optional)
                </label>
                <textarea
                  name="deliveryInstructions"
                  value={formData.deliveryInstructions}
                  onChange={handleInputChange}
                  rows="2"
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Any special delivery instructions..."
                />
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Payment Method</h3>
                <div className="space-y-3">
                  <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="card"
                      checked={formData.paymentMethod === 'card'}
                      onChange={handleInputChange}
                      className="mr-3"
                    />
                    <div className="flex items-center">
                      <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                      </svg>
                      <span className="font-medium">Credit/Debit Card</span>
                    </div>
                  </label>
                  <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cash"
                      checked={formData.paymentMethod === 'cash'}
                      onChange={handleInputChange}
                      className="mr-3"
                    />
                    <div className="flex items-center">
                      <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      <span className="font-medium">Cash on Delivery</span>
                    </div>
                  </label>
                </div>
              </div>

              {!showPaymentForm && (
                <button
                  type="submit"
                  disabled={loading || cartItems.length === 0}
                  className="w-full bg-green-500 text-white py-3 rounded-lg hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition duration-300 font-semibold"
                >
                  {loading ? 'Processing...' : formData.paymentMethod === 'card' ? 'Continue to Payment' : `Place Order - $${total.toFixed(2)}`}
                </button>
              )}

              {cartItems.length === 0 && (
                <p className="text-red-500 text-center">Your cart is empty. Please add items to cart first.</p>
              )}
            </div>
          </form>

          {showPaymentForm && clientSecret && (
            <div className="mt-6">
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <StripePaymentForm
                  amount={total}
                  onSuccess={handlePaymentSuccess}
                  onError={handlePaymentError}
                />
              </Elements>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="bg-white p-6 rounded-lg shadow-md h-fit">
          <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
          
          {cartItems.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">Your cart is empty</p>
              <button 
                onClick={() => navigate('/products')}
                className="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-3 mb-4 max-h-80 overflow-y-auto">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex justify-between items-center border-b pb-2">
                    <div className="flex items-center space-x-3">
                      <img 
                        src={item.image} 
                        alt={item.name}
                        className="w-12 h-12 object-cover rounded"
                      />
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-2 border-t pt-4">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping:</span>
                  <span>${shipping.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between font-semibold text-lg border-t pt-2">
                  <span>Total:</span>
                  <span>{total.toFixed(2)}$</span>
                </div>
              </div>

              {formData.paymentMethod === 'cash' && !showPaymentForm && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-700">
                    <strong>💵 Cash on Delivery:</strong> Pay when you receive your order.
                  </p>
                </div>
              )}
              
              {formData.paymentMethod === 'card' && !showPaymentForm && (
                <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-sm text-green-700">
                    <strong>💳 Card Payment:</strong> Secure payment via Stripe.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Checkout;