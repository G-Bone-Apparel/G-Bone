import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, query, where, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { db } from '../../firebase';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalEmployees: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    deliveredOrders: 0,
    cancelledOrders: 0,
    presentToday: 0,
    openTickets: 0,
    monthlyRevenue: 0,
    activeTasks: 0,
    lowStockProducts: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribeFunctions = [];
    
    const setupRealTimeListeners = async () => {
      try {
        // Real-time users count
        const usersUnsubscribe = onSnapshot(
          query(collection(db, "users"), where("role", "==", "user")),
          (snapshot) => {
            setStats(prev => ({ ...prev, totalUsers: snapshot.size }));
          }
        );
        unsubscribeFunctions.push(usersUnsubscribe);

        // Real-time employees count
        const employeesUnsubscribe = onSnapshot(
          query(collection(db, "users"), where("role", "in", ["employee", "admin"])),
          (snapshot) => {
            setStats(prev => ({ ...prev, totalEmployees: snapshot.size }));
          }
        );
        unsubscribeFunctions.push(employeesUnsubscribe);

        // Real-time products count and low stock
        const productsUnsubscribe = onSnapshot(
          collection(db, "products"),
          (snapshot) => {
            const lowStockCount = snapshot.docs.filter(doc => {
              const product = doc.data();
              return (product.stock || 0) < 10; // Low stock threshold
            }).length;
            
            setStats(prev => ({ 
              ...prev, 
              totalProducts: snapshot.size,
              lowStockProducts: lowStockCount
            }));
          }
        );
        unsubscribeFunctions.push(productsUnsubscribe);

        // Real-time orders and revenue
        const ordersUnsubscribe = onSnapshot(
          collection(db, "orders"),
          (snapshot) => {
            let revenue = 0;
            let pending = 0;
            let delivered = 0;
            let cancelled = 0;
            let monthlyRevenue = 0;
            const currentMonth = new Date().getMonth();
            const currentYear = new Date().getFullYear();

            snapshot.forEach(doc => {
              const order = doc.data();
              revenue += order.totalAmount || 0;
              
              // Count orders by status
              if (order.status === 'delivered') {delivered++;}
              else if (order.status === 'cancelled') cancelled++;
              else{
                pending++;
              }

              // Calculate monthly revenue
              if (order.createdAt) {
                const orderDate = order.createdAt.toDate ? order.createdAt.toDate() : new Date(order.createdAt);
                if (orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear) {
                  monthlyRevenue += order.totalAmount || 0;
                }
              }
            });

            setStats(prev => ({
              ...prev,
              totalOrders: snapshot.size,
              totalRevenue: revenue,
              pendingOrders: pending,
              deliveredOrders: delivered,
              cancelledOrders: cancelled,
              monthlyRevenue: monthlyRevenue
            }));
          }
        );
        unsubscribeFunctions.push(ordersUnsubscribe);

        // Real-time attendance
        const today = new Date().toLocaleDateString('en-CA');
        const attendanceUnsubscribe = onSnapshot(
          query(collection(db, "attendance"), where("date", "==", today)),
          (snapshot) => {
            setStats(prev => ({ ...prev, presentToday: snapshot.size }));
          }
        );
        unsubscribeFunctions.push(attendanceUnsubscribe);

        // Real-time support tickets
        const ticketsUnsubscribe = onSnapshot(
          query(collection(db, "supportTickets"), where("status", "==", "open")),
          (snapshot) => {
            setStats(prev => ({ ...prev, openTickets: snapshot.size }));
          }
        );
        unsubscribeFunctions.push(ticketsUnsubscribe);

        // Real-time active tasks
        const tasksUnsubscribe = onSnapshot(
          query(collection(db, "tasks"), where("status", "in", ["pending", "in-progress"])),
          (snapshot) => {
            setStats(prev => ({ ...prev, activeTasks: snapshot.size }));
          }
        );
        unsubscribeFunctions.push(tasksUnsubscribe);

        // Recent orders
        const recentOrdersUnsubscribe = onSnapshot(
          query(collection(db, "orders"), orderBy("createdAt", "desc"), limit(5)),
          (snapshot) => {
            const orders = snapshot.docs.map(doc => ({
              id: doc.id,
              ...doc.data()
            }));
            setRecentOrders(orders);
          }
        );
        unsubscribeFunctions.push(recentOrdersUnsubscribe);

        // Recent activities
        const activitiesUnsubscribe = onSnapshot(
          query(collection(db, "orders"), orderBy("createdAt", "desc"), limit(10)),
          (snapshot) => {
            const activities = snapshot.docs.map(doc => {
              const order = doc.data();
              return {
                id: doc.id,
                type: 'order',
                title: `New Order #${doc.id.substring(0, 8)}`,
                description: `${formatCurrency(order.totalAmount || 0)} - ${order.status}`,
                timestamp: order.createdAt,
                icon: '🛒'
              };
            });
            setRecentActivities(activities.slice(0, 6));
          }
        );
        unsubscribeFunctions.push(activitiesUnsubscribe);

        setLoading(false);
      } catch (error) {
        console.error("Error setting up real-time listeners:", error);
        setLoading(false);
      }
    };

    setupRealTimeListeners();

    // Cleanup function
    return () => {
      unsubscribeFunctions.forEach(unsubscribe => unsubscribe());
    };
  }, []);

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    
    if (timestamp.toDate && typeof timestamp.toDate === 'function') {
      return timestamp.toDate().toLocaleDateString();
    }
    
    try {
      const date = new Date(timestamp);
      return isNaN(date.getTime()) ? 'Invalid Date' : date.toLocaleDateString();
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const statCards = [
    { 
      title: 'Total Revenue', 
      value: formatCurrency(stats.totalRevenue), 
      color: 'green', 
      link: '/admin/accounting',
      icon: '💰',
      description: 'All-time sales'
    },
    { 
      title: 'Monthly Revenue', 
      value: formatCurrency(stats.monthlyRevenue), 
      color: 'emerald', 
      link: '/admin/accounting',
      icon: '📊',
      description: 'This month'
    },
    { 
      title: 'Total Orders', 
      value: stats.totalOrders, 
      color: 'blue', 
      link: '/admin/orders',
      icon: '🛒',
      description: 'All orders'
    },
    { 
      title: 'Pending Orders', 
      value: stats.pendingOrders, 
      color: 'orange', 
      link: '/admin/orders',
      icon: '⏳',
      description: 'Need attention'
    },
    { 
      title: 'Delivered Orders', 
      value: stats.deliveredOrders, 
      color: 'green', 
      icon: '✅',
      description: 'Completed orders'
    },
    { 
      title: 'Cancelled Orders', 
      value: stats.cancelledOrders, 
      color: 'red', 
      icon: '❌',
      description: 'Cancelled orders'
    },
    { 
      title: 'Total Customers', 
      value: stats.totalUsers, 
      color: 'purple', 
      link: '/admin/employees',
      icon: '👥',
      description: 'Registered users'
    }
  ];

  const secondaryStats = [
    { 
      title: 'Team Members', 
      value: stats.totalEmployees, 
      color: 'indigo', 
      link: '/admin/employees',
      icon: '👨‍💼'
    },
    { 
      title: 'Products', 
      value: stats.totalProducts, 
      color: 'teal', 
      link: '/admin/products',
      icon: '📦'
    },
    { 
      title: 'Low Stock', 
      value: stats.lowStockProducts, 
      color: 'red', 
      link: '/admin/products',
      icon: '⚠️'
    },
    { 
      title: 'Present Today', 
      value: `${stats.presentToday}/${stats.totalEmployees}`, 
      color: 'green', 
      link: '/admin/attendance-tasks',
      icon: '✅'
    },
    { 
      title: 'Open Tickets', 
      value: stats.openTickets, 
      color: 'yellow', 
      link: '/admin/attendance-tasks',
      icon: '🎫'
    },
    { 
      title: 'Active Tasks', 
      value: stats.activeTasks, 
      color: 'blue', 
      link: '/admin/attendance-tasks',
      icon: '📝'
    }
  ];

  const colorClasses = {
    green: 'bg-gradient-to-br from-green-500 to-green-600 border-green-400',
    emerald: 'bg-gradient-to-br from-emerald-500 to-emerald-600 border-emerald-400',
    blue: 'bg-gradient-to-br from-blue-500 to-blue-600 border-blue-400',
    orange: 'bg-gradient-to-br from-orange-500 to-orange-600 border-orange-400',
    purple: 'bg-gradient-to-br from-purple-500 to-purple-600 border-purple-400',
    indigo: 'bg-gradient-to-br from-indigo-500 to-indigo-600 border-indigo-400',
    teal: 'bg-gradient-to-br from-teal-500 to-teal-600 border-teal-400',
    red: 'bg-gradient-to-br from-red-500 to-red-600 border-red-400',
    yellow: 'bg-gradient-to-br from-yellow-500 to-yellow-600 border-yellow-400'
  };

  if (loading) {
    return (
      <div className="container mx-auto p-4">
        <div className="flex items-center justify-center min-h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading dashboard data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">Real-time overview of your business performance</p>
        </div>
        <div className="mt-4 lg:mt-0">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
            <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
            Live Data
          </span>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <Link 
            key={index} 
            to={stat.link}
            className={`${colorClasses[stat.color]} text-white p-5 rounded-xl transition-all duration-300 hover:shadow-lg hover:scale-105 border-l-4`}
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm opacity-90">{stat.title}</p>
                <p className="text-2xl font-bold mt-2">{stat.value}</p>
                <p className="text-xs opacity-80 mt-1">{stat.description}</p>
              </div>
              <div className="text-3xl opacity-90">
                {stat.icon}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Secondary Metrics and Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Additional Metrics & Quick Stats */}
        <div className="lg:col-span-1 space-y-6">
          {/* Secondary Metrics Grid */}
          <div className="grid grid-cols-2 gap-4">
            {secondaryStats.map((stat, index) => (
              <Link 
                key={index} 
                to={stat.link}
                className={`${colorClasses[stat.color]} text-white p-4 rounded-lg transition-all duration-300 hover:shadow-lg border-l-4`}
              >
                <div className="text-center">
                  <div className="text-2xl mb-1">{stat.icon}</div>
                  <p className="text-lg font-bold">{stat.value}</p>
                  <p className="text-xs opacity-90 mt-1">{stat.title}</p>
                </div>
              </Link>
            ))}
          </div>

          {/* Quick Stats */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Business Insights</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Avg. Order Value</span>
                <span className="font-semibold">
                  {stats.totalOrders > 0 ? formatCurrency(stats.totalRevenue / stats.totalOrders) : formatCurrency(0)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Conversion Rate</span>
                <span className="font-semibold">
                  {stats.totalUsers > 0 ? ((stats.totalOrders / stats.totalUsers) * 100).toFixed(1) : '0'}%
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Attendance Rate</span>
                <span className="font-semibold">
                  {stats.totalEmployees > 0 ? ((stats.presentToday / stats.totalEmployees) * 100).toFixed(1) : '0'}%
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Order Fulfillment</span>
                <span className="font-semibold">
                  {stats.totalOrders > 0 ? 
                    (((stats.totalOrders - stats.pendingOrders - stats.cancelledOrders) / stats.totalOrders) * 100).toFixed(1) : '0'}%
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Cancellation Rate</span>
                <span className="font-semibold">
                  {stats.totalOrders > 0 ? 
                    ((stats.cancelledOrders / stats.totalOrders) * 100).toFixed(1) : '0'}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Column - Recent Orders */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">Recent Orders</h3>
                <Link to="/admin/orders" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  View All
                </Link>
              </div>
            </div>
            <div className="p-4">
              {recentOrders.length > 0 ? (
                <div className="space-y-3">
                  {recentOrders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-blue-600 text-sm">🛒</span>
                        </div>
                        <div>
                          <p className="font-medium text-sm text-gray-900">
                            Order #{order.id.substring(0, 8)}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatCurrency(order.totalAmount || 0)} • {formatDate(order.createdAt)}
                          </p>
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                        order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        order.status === 'processing' ? 'bg-blue-100 text-blue-800' :
                        order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-gray-400 text-4xl mb-2">🛒</div>
                  <p className="text-gray-500">No recent orders</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Quick Actions & System Status */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full">
            <div className="p-6 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900">Quick Actions</h3>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-2 gap-3">
                <Link 
                  to="/admin/products" 
                  className="p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors text-center group border-2 border-transparent hover:border-blue-300"
                >
                  <div className="text-blue-600 text-xl mb-2">📦</div>
                  <p className="font-medium text-sm text-gray-900">Manage Products</p>
                  <p className="text-xs text-gray-600">Inventory & stock</p>
                </Link>
                
                <Link 
                  to="/admin/employees" 
                  className="p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors text-center group border-2 border-transparent hover:border-green-300"
                >
                  <div className="text-green-600 text-xl mb-2">👥</div>
                  <p className="font-medium text-sm text-gray-900">Team Management</p>
                  <p className="text-xs text-gray-600">Staff & roles</p>
                </Link>
                
                <Link 
                  to="/admin/orders" 
                  className="p-4 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors text-center group border-2 border-transparent hover:border-orange-300"
                >
                  <div className="text-orange-600 text-xl mb-2">🛒</div>
                  <p className="font-medium text-sm text-gray-900">Process Orders</p>
                  <p className="text-xs text-gray-600">Fulfillment</p>
                </Link>
                {/* ADD THIS NEW BLOG MANAGEMENT BUTTON */}
        <Link 
          to="/admin/blogs" 
          className="p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors text-center group border-2 border-transparent hover:border-purple-300"
        >
          <div className="text-purple-600 text-xl mb-2">📝</div>
          <p className="font-medium text-sm text-gray-900">Blog Management</p>
          <p className="text-xs text-gray-600">Content & articles</p>
        </Link>
                
                <Link 
                  to="/admin/accounting" 
                  className="p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors text-center group border-2 border-transparent hover:border-purple-300"
                >
                  <div className="text-purple-600 text-xl mb-2">💰</div>
                  <p className="font-medium text-sm text-gray-900">Accounting</p>
                  <p className="text-xs text-gray-600">Finance & reports</p>
                </Link>
              </div>
              
              {/* System Status */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg border">
                <h4 className="font-medium text-sm text-gray-900 mb-3">System Status</h4>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Database</span>
                    <span className="text-green-600 font-medium flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                      Online
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Orders Sync</span>
                    <span className="text-green-600 font-medium">Live</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Last Updated</span>
                    <span className="text-gray-600">Just now</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">System Load</span>
                    <span className="text-green-600 font-medium">Optimal</span>
                  </div>
                </div>
              </div>

              {/* Quick Tips */}
              <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="font-medium text-sm text-gray-900 mb-2">💡 Quick Tip</h4>
                <p className="text-xs text-gray-600">
                  {stats.pendingOrders > 0 
                    ? `You have ${stats.pendingOrders} pending orders needing attention.`
                    : 'All orders are processed. Great job!'
                  }
                </p>
                {stats.lowStockProducts > 0 && (
                  <p className="text-xs text-red-600 mt-1">
                    ⚠️ {stats.lowStockProducts} products are low in stock.
                  </p>
                )}
                {stats.cancelledOrders > 0 && (
                  <p className="text-xs text-orange-600 mt-1">
                    📊 {stats.cancelledOrders} orders were cancelled.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;