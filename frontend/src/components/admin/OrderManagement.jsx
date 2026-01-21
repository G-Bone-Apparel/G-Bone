// D:\ecommerence ashia\project1\frontend\src\components\admin\OrderManagement.jsx
import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, limit, startAfter, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusUpdate, setStatusUpdate] = useState({
    status: '',
    deliveryDate: '',
  
  });
  const [lastVisible, setLastVisible] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchInitialOrders();
  }, []);

  const fetchInitialOrders = async () => {
    try {
      setLoading(true);
      const ordersRef = collection(db, "orders");
      const q = query(
        ordersRef, 
        orderBy("createdAt", "desc"), 
        limit(10)
      );
      
      const querySnapshot = await getDocs(q);
      const ordersData = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        ordersData.push({
          id: doc.id,
          ...data,
          // Convert Firestore timestamps to readable dates
          createdAt: data.createdAt?.toDate?.() || data.createdAt,
          updatedAt: data.updatedAt?.toDate?.() || data.updatedAt,
          deliveryDate: data.deliveryDate || null
        });
      });

      setOrders(ordersData);
      
      // Set the last visible document for pagination
      const lastDoc = querySnapshot.docs[querySnapshot.docs.length - 1];
      setLastVisible(lastDoc);
      setHasMore(ordersData.length === 10);
    } catch (error) {
      console.error("Error fetching initial orders:", error);
      alert('Error fetching orders');
    } finally {
      setLoading(false);
    }
  };

  const loadMoreOrders = async () => {
    if (!lastVisible || !hasMore) return;

    try {
      setLoadingMore(true);
      const ordersRef = collection(db, "orders");
      const q = query(
        ordersRef,
        orderBy("createdAt", "desc"),
        startAfter(lastVisible),
        limit(10)
      );

      const querySnapshot = await getDocs(q);
      const newOrders = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        newOrders.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate?.() || data.createdAt,
          updatedAt: data.updatedAt?.toDate?.() || data.updatedAt,
          deliveryDate: data.deliveryDate || null
        });
      });

      setOrders(prev => [...prev, ...newOrders]);
      
      // Update last visible document
      const lastDoc = querySnapshot.docs[querySnapshot.docs.length - 1];
      setLastVisible(lastDoc);
      setHasMore(newOrders.length === 10);
    } catch (error) {
      console.error("Error loading more orders:", error);
      alert('Error loading more orders');
    } finally {
      setLoadingMore(false);
    }
  };

  // FIXED: This function now calls your backend API to send emails
  const updateOrderStatus = async (orderId, updateData) => {
    if (!updateData.status) {
      alert('Please select a status');
      return;
    }

    try {
      setUpdating(true);
      
      console.log('🔄 Updating order status via API:', { orderId, updateData });

      // Call your backend API to update status and send email
      const response = await fetch(`${import.meta.env.VITE_BASE_URL}/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: updateData.status,
          deliveryDate: updateData.deliveryDate || undefined,
        
          updatedBy: 'Admin'
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to update order status');
      }

      console.log('✅ API Response:', result);

      // Also update in Firebase for real-time sync (optional but recommended)
      const orderRef = doc(db, "orders", orderId);
      const updateFields = {
        status: updateData.status,
        updatedBy: 'Admin',
        updatedAt: new Date()
      };
      
      if (updateData.deliveryDate) {
        updateFields.deliveryDate = updateData.deliveryDate;
      }
      
      await updateDoc(orderRef, updateFields);

      // Show success message with email status
      if (result.emailSent) {
        alert(`✅ Order status updated successfully!\n📧 Email sent to customer.`);
      } else {
        alert(`✅ Order status updated successfully!\n⚠️ Email failed: ${result.emailDetails?.error || 'Unknown error'}`);
      }
      
      // Update local state to reflect changes immediately
      setOrders(prevOrders => 
        prevOrders.map(order => 
          order.id === orderId 
            ? { 
                ...order, 
                status: updateData.status,
                deliveryDate: updateData.deliveryDate || order.deliveryDate,
                updatedAt: new Date()
              }
            : order
        )
      );
      
      setSelectedOrder(null);
      setStatusUpdate({ status: '', deliveryDate: '' });
      
    } catch (error) {
      console.error("❌ Error updating order status:", error);
      
      // Check if it's a network error
      if (error.message.includes('Failed to fetch')) {
        alert('❌ Cannot connect to server. Please make sure your backend server is running on port 3000.');
      } else {
        alert(`Failed to update order status: ${error.message}`);
      }
    } finally {
      setUpdating(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'processing': return 'bg-purple-100 text-purple-800';
      case 'shipped': return 'bg-orange-100 text-orange-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    
    // Handle Firebase Timestamp
    if (dateString.toDate && typeof dateString.toDate === 'function') {
      return dateString.toDate().toLocaleDateString();
    }
    
    // Handle regular date string
    try {
      const date = new Date(dateString);
      return isNaN(date.getTime()) ? 'Invalid Date' : date.toLocaleDateString();
    } catch (error) {
      return 'Invalid Date';
    }
  };

  // Format date for input field (YYYY-MM-DD)
  const formatDateForInput = (dateString) => {
    if (!dateString) return '';
    
    if (dateString.toDate && typeof dateString.toDate === 'function') {
      return dateString.toDate().toISOString().split('T')[0];
    }
    
    try {
      const date = new Date(dateString);
      return isNaN(date.getTime()) ? '' : date.toISOString().split('T')[0];
    } catch (error) {
      return '';
    }
  };

  // Check if order status allows updates
  const canUpdateOrder = (status) => {
    return !['delivered', 'cancelled'].includes(status);
  };

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      loadMoreOrders();
    }
  };

  const handleUpdateClick = (order) => {
    setSelectedOrder(order);
    setStatusUpdate({
      status: order.status,
      deliveryDate: formatDateForInput(order.deliveryDate),
   
    });
  };

  // Show tracking number field only for shipped status
  const showTrackingField = statusUpdate.status === 'shipped';

  if (loading) return <div className="text-center py-8">Loading orders...</div>;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Order Management</h1>
      
      {/* Status Update Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full">
            <h3 className="text-xl font-semibold mb-4">
              Update Order #{selectedOrder.id.substring(0, 8)}
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  value={statusUpdate.status}
                  onChange={(e) => setStatusUpdate({...statusUpdate, status: e.target.value})}
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  disabled={updating}
                >
                  <option value="">Select Status</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

             

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Delivery Date
                </label>
                <input
                  type="date"
                  value={statusUpdate.deliveryDate}
                  onChange={(e) => setStatusUpdate({...statusUpdate, deliveryDate: e.target.value})}
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  disabled={updating}
                />
              </div>

              <div className="bg-blue-50 p-3 rounded border border-blue-200">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> Updating status will automatically send an email notification to the customer.
                </p>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => updateOrderStatus(selectedOrder.id, statusUpdate)}
                  disabled={updating}
                  className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:bg-green-300 disabled:cursor-not-allowed flex items-center"
                >
                  {updating ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Updating...
                    </>
                  ) : 'Update Order'}
                </button>
                <button
                  onClick={() => {
                    setSelectedOrder(null);
                    setStatusUpdate({ status: '', deliveryDate: '', trackingNumber: '' });
                  }}
                  disabled={updating}
                  className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Order ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Customer
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Items
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Total
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Payment
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Delivery Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  #{order.id.substring(0, 8)}
                </td>
                <td className="px-6 py-4">
                  <div>
                    <p className="font-medium">{order.customerName}</p>
                    <p className="text-sm text-gray-500">{order.customerEmail}</p>
                    <p className="text-sm text-gray-500">{order.customerPhone}</p>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="max-w-xs">
                    {order.items?.slice(0, 2).map((item, index) => (
                      <div key={index} className="text-sm">
                        {item.name} (x{item.quantity})
                      </div>
                    ))}
                    {order.items?.length > 2 && (
                      <div className="text-sm text-gray-500">
                        +{order.items.length - 2} more items
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  ${order.totalAmount?.toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-sm capitalize">
                    {order.paymentMethod}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {formatDate(order.deliveryDate)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {canUpdateOrder(order.status) ? (
                    <button
                      onClick={() => handleUpdateClick(order)}
                      className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 transition-colors"
                    >
                      Update
                    </button>
                  ) : (
                    <span className="text-gray-400 text-sm">Completed</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {orders.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">No orders found.</p>
          </div>
        )}

        {/* Load More Button */}
        {hasMore && (
          <div className="text-center py-4 border-t">
            <button
              onClick={handleLoadMore}
              disabled={loadingMore}
              className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 disabled:bg-blue-300 disabled:cursor-not-allowed transition-colors"
            >
              {loadingMore ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Loading...
                </>
              ) : 'Load More'}
            </button>
          </div>
        )}

        {!hasMore && orders.length > 0 && (
          <div className="text-center py-4 border-t">
            <p className="text-gray-500">All orders loaded</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderManagement;