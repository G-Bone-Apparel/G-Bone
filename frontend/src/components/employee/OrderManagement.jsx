// D:\ecommerence ashia\project1\frontend\src\components\employee\OrderManagement.jsx
import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const OrderManagement = () => {
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState([]);
  const [displayedOrders, setDisplayedOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusUpdate, setStatusUpdate] = useState({
    status: '',
    deliveryDate: ''
  });
  const [filterStatus, setFilterStatus] = useState('all');
  const [showAll, setShowAll] = useState(false);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchOrders();
  }, [filterStatus]);

  useEffect(() => {
    if (showAll) {
      setDisplayedOrders(orders);
    } else {
      setDisplayedOrders(orders.slice(0, itemsPerPage));
    }
  }, [orders, showAll]);

  const fetchOrders = async () => {
    try {
      const filters = {};
      if (filterStatus !== 'all') {
        filters.status = filterStatus;
      }
      
      const data = await apiService.getOrders(filters);
      setOrders(data.orders || []);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId) => {
    if (!statusUpdate.status) {
      alert('Please select a status');
      return;
    }

    try {
      const result = await apiService.updateOrderStatus(orderId, {
        ...statusUpdate,
        updatedBy: currentUser.email
      });
      
      if (result.message) {
        alert('Order status updated successfully! Email sent to customer.');
        setSelectedOrder(null);
        setStatusUpdate({ status: '', deliveryDate: '' });
        fetchOrders();
      }
    } catch (error) {
      console.error("Error updating order status:", error);
      alert('Failed to update order status');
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
    
    // Handle Firestore timestamp
    if (dateString.toDate && typeof dateString.toDate === 'function') {
      return dateString.toDate().toLocaleDateString();
    }
    
    // Handle string dates
    try {
      const date = new Date(dateString);
      return isNaN(date.getTime()) ? 'Invalid Date' : date.toLocaleDateString();
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const getStatusBadge = (status) => (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );

  // Calculate total price (product prices + 250 shipping)
  const calculateTotal = (order) => {
    const itemsTotal = order.items?.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0) || 0;
    
    return (itemsTotal + 250).toFixed(2); // Add 250 shipping
  };

  const canUpdateStatus = (order) => {
    return order.status !== 'delivered' && order.status !== 'cancelled';
  };

  if (loading) return (
    <div className="container mx-auto p-4">
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading orders...</p>
      </div>
    </div>
  );

  return (
    <div className="container mx-auto p-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <h1 className="text-3xl font-bold">Order Management</h1>
        <div className="mt-4 md:mt-0 flex space-x-4">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="p-2 border rounded text-sm"
          >
            <option value="all">All Orders</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <button
            onClick={fetchOrders}
            className="bg-blue-500 text-white px-4 py-2 rounded text-sm hover:bg-blue-600"
          >
            Refresh
          </button>
        </div>
      </div>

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
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                  required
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
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                  min={new Date().toISOString().split('T')[0]}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Set the expected delivery date
                </p>
              </div>

              <div className="bg-gray-50 p-3 rounded">
                <h4 className="font-semibold text-sm mb-2">Customer Info:</h4>
                <p className="text-sm">{selectedOrder.customerName}</p>
                <p className="text-sm text-gray-600">{selectedOrder.customerEmail}</p>
                <p className="text-sm text-gray-600">{selectedOrder.customerPhone}</p>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => updateOrderStatus(selectedOrder.id)}
                  className="flex-1 bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:bg-gray-400"
                  disabled={!statusUpdate.status}
                >
                  Update Order
                </button>
                <button
                  onClick={() => {
                    setSelectedOrder(null);
                    setStatusUpdate({ status: '', deliveryDate: '' });
                  }}
                  className="flex-1 bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {orders.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">📦</div>
            <h3 className="text-lg font-semibold text-gray-600 mb-2">No orders found</h3>
            <p className="text-gray-500">
              {filterStatus === 'all' 
                ? "There are no orders in the system yet." 
                : `No orders with status "${filterStatus}" found.`
              }
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Order Details
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Customer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Items & Total
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status & Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {displayedOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-semibold text-gray-900">
                            #{order.id.substring(0, 8)}
                          </p>
                          <p className="text-sm text-gray-500">
                            {formatDate(order.createdAt)}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            Payment: {order.paymentMethod || 'Cash on Delivery'}
                          </p>
                        </div>
                      </td>
                      
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-gray-900">{order.customerName}</p>
                          <p className="text-sm text-gray-600">{order.customerEmail}</p>
                          <p className="text-sm text-gray-600">{order.customerPhone}</p>
                          <p className="text-xs text-gray-500 mt-1 max-w-xs truncate">
                            {order.customerAddress}
                          </p>
                        </div>
                      </td>
                      
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          {order.items?.slice(0, 3).map((item, index) => (
                            <div key={index} className="flex justify-between text-sm">
                              <span className="truncate max-w-xs">
                                {item.name} × {item.quantity}
                              </span>
                              <span className="font-medium ml-2">
                                ${(item.price * item.quantity).toFixed(2)}
                              </span>
                            </div>
                          ))}
                          {order.items?.length > 3 && (
                            <p className="text-xs text-gray-500">
                              +{order.items.length - 3} more items
                            </p>
                          )}
                          <div className="border-t pt-1 mt-1">
                            <p className="text-xs text-gray-500">Shipping: 10$</p>
                            <p className="text-sm font-semibold">
                              Total: ${calculateTotal(order)}
                            </p>
                          </div>
                        </div>
                      </td>
                      
                      <td className="px-6 py-4">
                        <div className="space-y-2">
                          <div>
                            {getStatusBadge(order.status)}
                          </div>
                          <div className="text-xs text-gray-500">
                            <p>Delivery: {formatDate(order.deliveryDate)}</p>
                            {order.updatedBy && (
                              <p>Updated by: {order.updatedBy}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      
                      <td className="px-6 py-4">
                        {canUpdateStatus(order) ? (
                          <button
                            onClick={() => {
                              setSelectedOrder(order);
                              setStatusUpdate({
                                status: order.status,
                                deliveryDate: order.deliveryDate || ''
                              });
                            }}
                            className="bg-blue-500 text-white px-4 py-2 rounded text-sm hover:bg-blue-600 transition-colors w-full mb-2"
                          >
                            Update Status
                          </button>
                        ) : (
                          <div className="bg-gray-200 text-gray-600 px-4 py-2 rounded text-sm text-center w-full mb-2 cursor-not-allowed">
                            Status Locked
                          </div>
                        )}
                        <button
                          onClick={() => {
                            setSelectedOrder(order);
                            setStatusUpdate({
                              status: order.status,
                              deliveryDate: order.deliveryDate || ''
                            });
                          }}
                          className="bg-gray-500 text-white px-4 py-2 rounded text-sm hover:bg-gray-600 transition-colors w-full"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Load More Button */}
            {!showAll && orders.length > itemsPerPage && (
              <div className="p-4 border-t border-gray-200 text-center">
                <button
                  onClick={() => setShowAll(true)}
                  className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Load All Orders ({orders.length - itemsPerPage} more)
                </button>
                <p className="text-sm text-gray-500 mt-2">
                  Showing {itemsPerPage} of {orders.length} orders
                </p>
              </div>
            )}

            {/* Show Less Button */}
            {showAll && orders.length > itemsPerPage && (
              <div className="p-4 border-t border-gray-200 text-center">
                <button
                  onClick={() => setShowAll(false)}
                  className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Show Less (First {itemsPerPage})
                </button>
                <p className="text-sm text-gray-500 mt-2">
                  Showing all {orders.length} orders
                </p>
              </div>
            )}
          </>
        )}
      </div>

     {/* Quick Stats */}
<div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
  <div className="bg-white p-4 rounded-lg shadow-sm border">
    <p className="text-sm text-gray-600">Total Orders</p>
    <p className="text-2xl font-bold">{orders.length}</p>
  </div>
  <div className="bg-white p-4 rounded-lg shadow-sm border">
    <p className="text-sm text-gray-600">Pending</p>
    <p className="text-2xl font-bold text-yellow-600">
      {orders.length - 
       orders.filter(o => o.status === 'delivered').length - 
       orders.filter(o => o.status === 'cancelled').length}
    </p>
  </div>
  <div className="bg-white p-4 rounded-lg shadow-sm border">
    <p className="text-sm text-gray-600">Delivered</p>
    <p className="text-2xl font-bold text-green-600">
      {orders.filter(o => o.status === 'delivered').length}
    </p>
  </div>
  <div className="bg-white p-4 rounded-lg shadow-sm border">
    <p className="text-sm text-gray-600">Cancelled</p>
    <p className="text-2xl font-bold text-red-600">
      {orders.filter(o => o.status === 'cancelled').length}
    </p>
  </div>
</div>
</div>
  );
};

export default OrderManagement;