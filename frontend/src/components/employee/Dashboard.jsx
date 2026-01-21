// D:\ecommerence ashia\project1\frontend\src\components\employee\Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, query, where, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../contexts/AuthContext';

const EmployeeDashboard = () => {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingTasks: 0,
    completedTasks: 0,
    attendanceCount: 0,
    isAttendanceMarked: false
  });
  const [recentTasks, setRecentTasks] = useState([]);
  const [showTicketForm, setShowTicketForm] = useState(false);
  const [ticketData, setTicketData] = useState({
    title: '',
    description: '',
    priority: 'medium'
  });
  const [markingAttendance, setMarkingAttendance] = useState(false);

  useEffect(() => {
    if (currentUser) {
      fetchDashboardData();
      fetchRecentTasks();
      checkTodayAttendance();
    }
  }, [currentUser]);

  const fetchDashboardData = async () => {
    try {
      // Fetch orders assigned to employee
      const ordersQuery = query(collection(db, "orders"));
      const ordersSnapshot = await getDocs(ordersQuery);
      
      // Fetch tasks
      const tasksQuery = query(collection(db, "tasks"), where("assignedTo", "==", currentUser.uid));
      const tasksSnapshot = await getDocs(tasksQuery);
      
      let pending = 0;
      let completed = 0;
      tasksSnapshot.forEach(doc => {
        const task = doc.data();
        if (task.status === 'completed') completed++;
        else pending++;
      });

      setStats(prev => ({
        ...prev,
        totalOrders: ordersSnapshot.size,
        pendingTasks: pending,
        completedTasks: completed
      }));
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    }
  };

  const checkTodayAttendance = async () => {
    try {
      const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD format
      const attendanceQuery = query(
        collection(db, "attendance"), 
        where("employeeId", "==", currentUser.uid),
        where("date", "==", today)
      );
      const attendanceSnapshot = await getDocs(attendanceQuery);
      
      setStats(prev => ({
        ...prev,
        attendanceCount: attendanceSnapshot.size,
        isAttendanceMarked: attendanceSnapshot.size > 0
      }));
    } catch (error) {
      console.error("Error checking attendance:", error);
    }
  };

  const markAttendance = async () => {
    if (stats.isAttendanceMarked) {
      alert('Attendance already marked for today!');
      return;
    }

    setMarkingAttendance(true);
    try {
      const today = new Date().toLocaleDateString('en-CA');
      const now = new Date();
      
      await addDoc(collection(db, "attendance"), {
        employeeId: currentUser.uid,
        employeeName: currentUser.email,
        employeeEmail: currentUser.email,
        date: today,
        timestamp: serverTimestamp(),
        checkInTime: now.toLocaleTimeString(),
        status: 'present',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      // Update stats
      setStats(prev => ({
        ...prev,
        attendanceCount: 1,
        isAttendanceMarked: true
      }));
      
      alert('Attendance marked successfully!');
    } catch (error) {
      console.error("Error marking attendance:", error);
      alert('Failed to mark attendance: ' + error.message);
    } finally {
      setMarkingAttendance(false);
    }
  };

  const fetchRecentTasks = async () => {
    try {
      const q = query(
        collection(db, "tasks"), 
        where("assignedTo", "==", currentUser.uid),
        where("status", "in", ["pending", "in-progress"])
      );
      const querySnapshot = await getDocs(q);
      const tasks = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })).slice(0, 5);
      setRecentTasks(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, "supportTickets"), {
        ...ticketData,
        employeeId: currentUser.uid,
        employeeName: currentUser.email,
        status: 'open',
        createdAt: new Date(),
        updatedAt: new Date()
      });

      setShowTicketForm(false);
      setTicketData({ title: '', description: '', priority: 'medium' });
      alert('Support ticket created successfully!');
    } catch (error) {
      console.error("Error creating ticket:", error);
    }
  };

  // Safe date formatting function
  const formatDueDate = (dueDate) => {
    if (!dueDate) return 'No due date';
    
    // If it's a Firestore Timestamp
    if (dueDate.toDate && typeof dueDate.toDate === 'function') {
      return dueDate.toDate().toLocaleDateString();
    }
    
    // If it's a string (ISO string or simple date string)
    try {
      const date = new Date(dueDate);
      return isNaN(date.getTime()) ? dueDate : date.toLocaleDateString();
    } catch (error) {
      return dueDate; // Return as-is if parsing fails
    }
  };

  const statCards = [
    // { 
    //   title: 'Total Orders', 
    //   value: stats.totalOrders, 
    //   color: 'blue', 
    //   link: '/employee/orders',
    //   icon: '📦'
    // },
    { 
      title: 'Pending Tasks', 
      value: stats.pendingTasks, 
      color: 'orange', 
      link: '/employee/tasks',
      icon: '✅'
    },
    { 
      title: 'Completed Tasks', 
      value: stats.completedTasks, 
      color: 'green', 
      link: '/employee/tasks',
      icon: '🎯'
    },
    { 
      title: "Today's Attendance", 
      value: stats.isAttendanceMarked ? 'Marked' : 'Not Marked', 
      color: stats.isAttendanceMarked ? 'green' : 'red', 
      link: '/employee/attendance',
      icon: stats.isAttendanceMarked ? '✅' : '⏰'
    }
  ];

  const colorClasses = {
    blue: 'bg-blue-500 hover:bg-blue-600',
    green: 'bg-green-500 hover:bg-green-600',
    orange: 'bg-orange-500 hover:bg-orange-600',
    red: 'bg-red-500 hover:bg-red-600'
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Employee Dashboard</h1>
      
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => (
          <Link 
            key={index} 
            to={stat.link}
            className={`${colorClasses[stat.color]} text-white p-6 rounded-lg transition duration-300`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">{stat.title}</h2>
                <p className="text-3xl font-bold mt-2">{stat.value}</p>
              </div>
              <span className="text-3xl">{stat.icon}</span>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Tasks */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Recent Tasks</h2>
            <Link to="/employee/tasks" className="text-blue-500 hover:text-blue-700">
              View All
            </Link>
          </div>
          {recentTasks.length === 0 ? (
            <p className="text-gray-500">No pending tasks</p>
          ) : (
            <div className="space-y-3">
              {recentTasks.map(task => (
                <div key={task.id} className="border-l-4 border-blue-500 pl-4 py-2">
                  <h3 className="font-semibold">{task.title}</h3>
                  <p className="text-sm text-gray-600">Due: {formatDueDate(task.dueDate)}</p>
                  <span className={`text-xs px-2 py-1 rounded ${
                    task.priority === 'high' ? 'bg-red-100 text-red-800' : 
                    task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' : 
                    'bg-green-100 text-green-800'
                  }`}>
                    {task.priority}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Support Tickets */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Support</h2>
            <button
              onClick={() => setShowTicketForm(true)}
              className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600"
            >
              Create Ticket
            </button>
          </div>
          
          {showTicketForm ? (
            <form onSubmit={handleCreateTicket} className="space-y-3">
              <input
                type="text"
                placeholder="Ticket Title"
                value={ticketData.title}
                onChange={(e) => setTicketData({...ticketData, title: e.target.value})}
                className="w-full p-2 border rounded"
                required
              />
              <textarea
                placeholder="Description"
                value={ticketData.description}
                onChange={(e) => setTicketData({...ticketData, description: e.target.value})}
                className="w-full p-2 border rounded"
                rows="3"
                required
              />
              <select
                value={ticketData.priority}
                onChange={(e) => setTicketData({...ticketData, priority: e.target.value})}
                className="p-2 border rounded"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
              <div className="flex space-x-2">
                <button type="submit" className="bg-green-500 text-white px-3 py-1 rounded text-sm">
                  Submit
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowTicketForm(false)}
                  className="bg-gray-500 text-white px-3 py-1 rounded text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <p className="text-gray-500">Need help? Create a support ticket.</p>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-6 rounded-lg shadow-md mt-6">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button
            onClick={markAttendance}
            disabled={stats.isAttendanceMarked || markingAttendance}
            className={`p-4 rounded-lg text-center transition duration-300 ${
              stats.isAttendanceMarked 
                ? 'bg-green-100 text-green-800 cursor-not-allowed' 
                : markingAttendance
                ? 'bg-gray-100 text-gray-800 cursor-not-allowed'
                : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
            }`}
          >
            <h3 className="font-semibold">
              {markingAttendance ? 'Marking...' : 
               stats.isAttendanceMarked ? 'Attendance Marked' : 'Mark Attendance'}
            </h3>
            <p className="text-sm mt-1">
              {stats.isAttendanceMarked ? 'Already marked today' : 'Click to mark today'}
            </p>
          </button>
          
        
         
          <Link to="/employee/tasks" className="bg-orange-100 text-orange-800 p-4 rounded-lg hover:bg-orange-200 text-center">
            <h3 className="font-semibold">View Tasks</h3>
          </Link>
        </div>
      </div>

      {/* Attendance Status */}
      <div className={`mt-4 p-4 rounded-lg text-center ${
        stats.isAttendanceMarked 
          ? 'bg-green-100 text-green-800 border border-green-300' 
          : 'bg-red-100 text-red-800 border border-red-300'
      }`}>
        <p className="font-semibold">
          {stats.isAttendanceMarked 
            ? '✅ Your attendance has been marked for today!' 
            : '⏰ Your attendance is not marked for today. Please mark it above.'}
        </p>
        <p className="text-sm mt-1">
          {stats.isAttendanceMarked 
            ? `Last marked: ${new Date().toLocaleDateString()}` 
            : `Today's date: ${new Date().toLocaleDateString()}`}
        </p>
      </div>
    </div>
  );
};

export default EmployeeDashboard;