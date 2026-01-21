// D:\ecommerence ashia\project1\frontend\src\components\admin\Accounting.jsx
import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from '../../firebase';

const Accounting = () => {
  const [financialData, setFinancialData] = useState({
    totalRevenue: 0,
    monthlyRevenue: 0,
    totalExpenses: 0,
    netProfit: 0,
    pendingRevenue: 0,
    averageOrderValue: 0,
    revenueGrowth: 0,
    totalOrders: 0,
    completedOrders: 0,
    refundAmount: 0
  });
  
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('current-month');

  useEffect(() => {
    fetchFinancialData();
  }, [selectedPeriod]);

  const fetchFinancialData = async () => {
    try {
      setLoading(true);
      
      // Get all orders
      const ordersQuery = query(collection(db, "orders"), orderBy("createdAt", "desc"));
      const ordersSnapshot = await getDocs(ordersQuery);
      const allOrders = ordersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // Calculate current date ranges
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();
      
      // Filter orders based on selected period
      let filteredOrders = allOrders;
      if (selectedPeriod === 'current-month') {
        filteredOrders = allOrders.filter(order => {
          const orderDate = order.createdAt?.toDate ? order.createdAt.toDate() : new Date(order.createdAt);
          return orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear;
        });
      } else if (selectedPeriod === 'last-month') {
        const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
        const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;
        filteredOrders = allOrders.filter(order => {
          const orderDate = order.createdAt?.toDate ? order.createdAt.toDate() : new Date(order.createdAt);
          return orderDate.getMonth() === lastMonth && orderDate.getFullYear() === lastMonthYear;
        });
      } else if (selectedPeriod === 'last-3-months') {
        const threeMonthsAgo = new Date();
        threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
        filteredOrders = allOrders.filter(order => {
          const orderDate = order.createdAt?.toDate ? order.createdAt.toDate() : new Date(order.createdAt);
          return orderDate >= threeMonthsAgo;
        });
      }

      // Calculate financial metrics
      const totalRevenue = filteredOrders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
      const completedOrders = filteredOrders.filter(order => order.status === 'delivered').length;
      const pendingOrders = filteredOrders.filter(order => 
        ['pending', 'confirmed', 'processing', 'shipped'].includes(order.status)
      );
      const pendingRevenue = pendingOrders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
      
      // Calculate expenses (simplified - 30% of revenue as operational costs)
      const totalExpenses = totalRevenue * 0.3;
      const netProfit = totalRevenue - totalExpenses;
      const averageOrderValue = filteredOrders.length > 0 ? totalRevenue / filteredOrders.length : 0;

      // Calculate monthly data for charts
      const monthlyRevenueData = calculateMonthlyRevenue(allOrders);
      
      // Get recent transactions (last 10 orders)
      const recentTransactionsData = allOrders.slice(0, 10).map(order => ({
        id: order.id,
        type: 'sale',
        amount: order.totalAmount,
        date: order.createdAt,
        customer: order.customerName,
        status: order.status
      }));

      setFinancialData({
        totalRevenue,
        monthlyRevenue: totalRevenue,
        totalExpenses,
        netProfit,
        pendingRevenue,
        averageOrderValue,
        revenueGrowth: 12.5, // This would be calculated based on previous period
        totalOrders: filteredOrders.length,
        completedOrders,
        refundAmount: totalRevenue * 0.02 // 2% refund rate estimate
      });

      setMonthlyData(monthlyRevenueData);
      setRecentTransactions(recentTransactionsData);
    } catch (error) {
      console.error("Error fetching financial data:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateMonthlyRevenue = (orders) => {
    const monthlyData = [];
    const now = new Date();
    
    // Get last 6 months
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = date.toLocaleString('default', { month: 'short' });
      const monthYear = `${monthName} ${date.getFullYear()}`;
      
      const monthRevenue = orders.reduce((sum, order) => {
        const orderDate = order.createdAt?.toDate ? order.createdAt.toDate() : new Date(order.createdAt);
        if (orderDate.getMonth() === date.getMonth() && orderDate.getFullYear() === date.getFullYear()) {
          return sum + (order.totalAmount || 0);
        }
        return sum;
      }, 0);
      
      monthlyData.push({
        month: monthYear,
        revenue: monthRevenue
      });
    }
    
    return monthlyData;
  };

 const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

  const formatDate = (date) => {
    if (!date) return 'N/A';
    
    if (date.toDate && typeof date.toDate === 'function') {
      return date.toDate().toLocaleDateString();
    }
    
    try {
      const parsedDate = new Date(date);
      return isNaN(parsedDate.getTime()) ? 'Invalid Date' : parsedDate.toLocaleDateString();
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered': return 'text-green-600 bg-green-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'shipped': return 'text-blue-600 bg-blue-100';
      case 'processing': return 'text-purple-600 bg-purple-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-4">
        <div className="flex items-center justify-center min-h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading financial data...</p>
          </div>
        </div>
      </div>
    );
  }

  const financialCards = [
    {
      title: 'Total Revenue',
      value: formatCurrency(financialData.totalRevenue),
      description: 'All-time revenue',
      color: 'green',
      icon: '💰',
      trend: '+12.5%'
    },
    {
      title: 'Net Profit',
      value: formatCurrency(financialData.netProfit),
      description: 'After expenses',
      color: 'emerald',
      icon: '📈',
      trend: '+8.2%'
    },
    {
      title: 'Pending Revenue',
      value: formatCurrency(financialData.pendingRevenue),
      description: 'Unfulfilled orders',
      color: 'yellow',
      icon: '⏳',
      trend: `${financialData.totalOrders - financialData.completedOrders} orders`
    },
    {
      title: 'Average Order',
      value: formatCurrency(financialData.averageOrderValue),
      description: 'Per transaction',
      color: 'blue',
      icon: '🛒',
      trend: '+5.3%'
    },
    {
      title: 'Total Expenses',
      value: formatCurrency(financialData.totalExpenses),
      description: 'Operational costs',
      color: 'red',
      icon: '💸',
      trend: '-2.1%'
    },
    {
      title: 'Completed Orders',
      value: financialData.completedOrders,
      description: 'Delivered successfully',
      color: 'teal',
      icon: '✅',
      trend: `${((financialData.completedOrders / financialData.totalOrders) * 100).toFixed(1)}% rate`
    }
  ];

  const colorClasses = {
    green: 'bg-gradient-to-br from-green-500 to-green-600 border-green-400',
    emerald: 'bg-gradient-to-br from-emerald-500 to-emerald-600 border-emerald-400',
    yellow: 'bg-gradient-to-br from-yellow-500 to-yellow-600 border-yellow-400',
    blue: 'bg-gradient-to-br from-blue-500 to-blue-600 border-blue-400',
    red: 'bg-gradient-to-br from-red-500 to-red-600 border-red-400',
    teal: 'bg-gradient-to-br from-teal-500 to-teal-600 border-teal-400'
  };

  return (
    <div className="container mx-auto p-4 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Accounting & Finance</h1>
          <p className="text-gray-600 mt-2">Real-time financial overview and transaction history</p>
        </div>
        <div className="mt-4 lg:mt-0 flex space-x-4">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="current-month">Current Month</option>
            <option value="last-month">Last Month</option>
            <option value="last-3-months">Last 3 Months</option>
            <option value="all-time">All Time</option>
          </select>
          <button
            onClick={fetchFinancialData}
            className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 flex items-center space-x-2"
          >
            <span>🔄</span>
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Financial Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {financialCards.map((card, index) => (
          <div key={index} className={`${colorClasses[card.color]} text-white p-6 rounded-xl transition-all duration-300 hover:shadow-lg hover:scale-105 border-l-4`}>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm opacity-90">{card.title}</p>
                <p className="text-2xl font-bold mt-2">{card.value}</p>
                <p className="text-xs opacity-80 mt-1">{card.description}</p>
                <p className="text-xs opacity-90 mt-2">{card.trend}</p>
              </div>
              <div className="text-3xl opacity-90">
                {card.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Revenue Chart */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Revenue Trend - Last 6 Months</h3>
            <div className="space-y-4">
              {monthlyData.map((month, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 w-20">{month.month}</span>
                  <div className="flex-1 mx-4">
                    <div className="bg-gray-200 rounded-full h-3">
                      <div 
                        className="bg-green-500 h-3 rounded-full transition-all duration-500"
                        style={{ 
                          width: `${Math.min((month.revenue / Math.max(...monthlyData.map(m => m.revenue))) * 100, 100)}%` 
                        }}
                      ></div>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-gray-900 w-20 text-right">
                    {formatCurrency(month.revenue)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mt-6">
            <h3 className="font-semibold text-gray-900 mb-4">Recent Transactions</h3>
            <div className="space-y-3">
              {recentTransactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 text-sm">💰</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        Order #{transaction.id.substring(0, 8)}
                      </p>
                      <p className="text-sm text-gray-600">
                        {transaction.customer} • {formatDate(transaction.date)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">
                      {formatCurrency(transaction.amount)}
                    </p>
                    <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(transaction.status)}`}>
                      {transaction.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Financial Summary & Quick Actions */}
        <div className="space-y-6">
          {/* Financial Summary */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Financial Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Gross Revenue</span>
                <span className="font-semibold">{formatCurrency(financialData.totalRevenue)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Operating Costs</span>
                <span className="font-semibold text-red-600">-{formatCurrency(financialData.totalExpenses)}</span>
              </div>
              <div className="flex justify-between items-center border-t pt-2">
                <span className="text-sm font-medium text-gray-900">Net Profit</span>
                <span className="font-semibold text-green-600">{formatCurrency(financialData.netProfit)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Profit Margin</span>
                <span className="font-semibold">
                  {financialData.totalRevenue > 0 ? 
                    ((financialData.netProfit / financialData.totalRevenue) * 100).toFixed(1) : 0
                  }%
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Order Completion</span>
                <span className="font-semibold">
                  {financialData.totalOrders > 0 ? 
                    ((financialData.completedOrders / financialData.totalOrders) * 100).toFixed(1) : 0
                  }%
                </span>
              </div>
            </div>
          </div>

          {/* Quick Financial Actions */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center space-x-2">
                <span>📊</span>
                <span>Generate Report</span>
              </button>
              <button className="w-full bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center space-x-2">
                <span>💳</span>
                <span>Record Expense</span>
              </button>
              <button className="w-full bg-purple-500 text-white py-2 rounded-lg hover:bg-purple-600 transition-colors flex items-center justify-center space-x-2">
                <span>📧</span>
                <span>Export Data</span>
              </button>
            </div>
          </div>

          {/* Performance Metrics */}
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-sm p-6 text-white">
            <h3 className="font-semibold mb-4">Performance Metrics</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm opacity-90">Revenue Growth</span>
                <span className="text-sm font-semibold">+{financialData.revenueGrowth}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm opacity-90">Customer LTV</span>
                <span className="text-sm font-semibold">{formatCurrency(245.50)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm opacity-90">Refund Rate</span>
                <span className="text-sm font-semibold">
                  {((financialData.refundAmount / financialData.totalRevenue) * 100).toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm opacity-90">Operating Ratio</span>
                <span className="text-sm font-semibold">
                  {((financialData.totalExpenses / financialData.totalRevenue) * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Accounting;