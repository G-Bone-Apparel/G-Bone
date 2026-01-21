// D:\ecommerence ashia\project1\frontend\src\components\admin\AttendanceTaskManagement.jsx
import React, { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, updateDoc, doc, query, where, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase';

const AttendanceTaskManagement = () => {
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toLocaleDateString('en-CA'));
  const [loading, setLoading] = useState(true);
  
  const [taskData, setTaskData] = useState({
    title: '',
    description: '',
    assignedTo: '',
    priority: 'medium',
    dueDate: new Date().toLocaleDateString('en-CA')
  });

  useEffect(() => {
    fetchAllData();
  }, [selectedDate]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchAttendanceRecords(),
        fetchTasks(),
        fetchEmployees()
      ]);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendanceRecords = async () => {
    try {
      const q = query(collection(db, "attendance"), where("date", "==", selectedDate));
      const querySnapshot = await getDocs(q);
      const records = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setAttendanceRecords(records);
    } catch (error) {
      console.error("Error fetching attendance:", error);
    }
  };

  const fetchTasks = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "tasks"));
      const tasksData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTasks(tasksData);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  const fetchEmployees = async () => {
    try {
      const q = query(collection(db, "users"), where("role", "in", ["employee", "admin"]));
      const querySnapshot = await getDocs(q);
      const employeesData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setEmployees(employeesData);
    } catch (error) {
      console.error("Error fetching employees:", error);
    }
  };

  const createTask = async (e) => {
    e.preventDefault();
    try {
      const assignedEmployee = employees.find(emp => emp.id === taskData.assignedTo);
      
      if (!assignedEmployee) {
        alert('Please select a valid employee');
        return;
      }

      await addDoc(collection(db, "tasks"), {
        ...taskData,
        assignedToName: assignedEmployee.email,
        assignedToEmail: assignedEmployee.email,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      setShowTaskForm(false);
      setTaskData({
        title: '',
        description: '',
        assignedTo: '',
        priority: 'medium',
        dueDate: new Date().toLocaleDateString('en-CA')
      });
      fetchTasks();
      alert('Task assigned successfully!');
    } catch (error) {
      console.error("Error creating task:", error);
      alert('Error creating task: ' + error.message);
    }
  };

  const updateTaskStatus = async (taskId, status) => {
    try {
      await updateDoc(doc(db, "tasks", taskId), {
        status: status,
        updatedAt: serverTimestamp()
      });
      fetchTasks();
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const deleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await deleteDoc(doc(db, "tasks", taskId));
        fetchTasks();
        alert('Task deleted successfully!');
      } catch (error) {
        console.error("Error deleting task:", error);
        alert('Error deleting task: ' + error.message);
      }
    }
  };

  const formatDate = (date) => {
    if (!date) return 'No date';
    
    if (date.toDate && typeof date.toDate === 'function') {
      return date.toDate().toLocaleDateString();
    }
    
    try {
      const parsedDate = new Date(date);
      return isNaN(parsedDate.getTime()) ? date : parsedDate.toLocaleDateString();
    } catch (error) {
      return date;
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return 'No time';
    
    if (timestamp.toDate && typeof timestamp.toDate === 'function') {
      return timestamp.toDate().toLocaleTimeString();
    }
    
    try {
      const parsedTime = new Date(timestamp);
      return isNaN(parsedTime.getTime()) ? 'Invalid time' : parsedTime.toLocaleTimeString();
    } catch (error) {
      return 'Invalid time';
    }
  };

  const getAttendanceStats = () => {
    const totalEmployees = employees.length;
    const presentToday = attendanceRecords.length;
    return { totalEmployees, presentToday, absent: totalEmployees - presentToday };
  };

  const stats = getAttendanceStats();

  if (loading) {
    return (
      <div className="container mx-auto p-4">
        <div className="text-center py-8">Loading data...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Attendance & Task Management</h1>

      {/* Attendance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-blue-500 text-white p-6 rounded-lg text-center">
          <h3 className="text-xl font-semibold">Total Employees</h3>
          <p className="text-3xl font-bold">{stats.totalEmployees}</p>
        </div>
        <div className="bg-green-500 text-white p-6 rounded-lg text-center">
          <h3 className="text-xl font-semibold">Present Today</h3>
          <p className="text-3xl font-bold">{stats.presentToday}</p>
        </div>
        <div className="bg-red-500 text-white p-6 rounded-lg text-center">
          <h3 className="text-xl font-semibold">Absent Today</h3>
          <p className="text-3xl font-bold">{stats.absent}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance Records */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Attendance Records</h2>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="p-2 border rounded"
            />
          </div>
          
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {attendanceRecords.map(record => (
              <div key={record.id} className="border-l-4 border-green-500 pl-4 py-2 bg-green-50">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold">{record.employeeName || record.employeeEmail}</h3>
                    <p className="text-sm text-gray-600">
                      Time: {formatTime(record.timestamp)}
                    </p>
                  </div>
                  <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm">
                    Present
                  </span>
                </div>
              </div>
            ))}
            {attendanceRecords.length === 0 && (
              <p className="text-gray-500 text-center py-4">No attendance records for selected date</p>
            )}
          </div>
        </div>

        {/* Task Management */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Task Management</h2>
            <button
              onClick={() => setShowTaskForm(true)}
              className="bg-blue-500 text-white px-3 py-2 rounded text-sm hover:bg-blue-600"
            >
              Assign New Task
            </button>
          </div>

          {showTaskForm && (
            <form onSubmit={createTask} className="mb-6 p-4 border rounded-lg space-y-3 bg-gray-50">
              <input
                type="text"
                placeholder="Task Title"
                value={taskData.title}
                onChange={(e) => setTaskData({...taskData, title: e.target.value})}
                className="w-full p-2 border rounded"
                required
              />
              <textarea
                placeholder="Description"
                value={taskData.description}
                onChange={(e) => setTaskData({...taskData, description: e.target.value})}
                className="w-full p-2 border rounded"
                rows="3"
                required
              />
              <select
                value={taskData.assignedTo}
                onChange={(e) => setTaskData({...taskData, assignedTo: e.target.value})}
                className="w-full p-2 border rounded"
                required
              >
                <option value="">Select Employee</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>
                    {emp.email} ({emp.role})
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={taskData.priority}
                  onChange={(e) => setTaskData({...taskData, priority: e.target.value})}
                  className="p-2 border rounded"
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                </select>
                <input
                  type="date"
                  value={taskData.dueDate}
                  onChange={(e) => setTaskData({...taskData, dueDate: e.target.value})}
                  className="p-2 border rounded"
                  required
                />
              </div>
              <div className="flex space-x-2">
                <button type="submit" className="bg-green-500 text-white px-3 py-2 rounded text-sm hover:bg-green-600">
                  Assign Task
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowTaskForm(false)}
                  className="bg-gray-500 text-white px-3 py-2 rounded text-sm hover:bg-gray-600"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3 max-h-96 overflow-y-auto">
            {tasks.map(task => (
              <div key={task.id} className="border-l-4 border-blue-500 pl-4 py-3 bg-gray-50 rounded">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <h3 className="font-semibold">{task.title}</h3>
                    <p className="text-sm text-gray-600">{task.description}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Assigned to: {task.assignedToName || task.assignedToEmail} | Due: {formatDate(task.dueDate)}
                    </p>
                  </div>
                  <div className="flex flex-col items-end space-y-1">
                    <span className={`text-xs px-2 py-1 rounded ${
                      task.priority === 'high' ? 'bg-red-100 text-red-800' : 
                      task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' : 
                      'bg-green-100 text-green-800'
                    }`}>
                      {task.priority}
                    </span>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600"
                      title="Delete Task"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className={`px-2 py-1 rounded text-xs ${
                    task.status === 'completed' ? 'bg-green-100 text-green-800' :
                    task.status === 'in-progress' ? 'bg-blue-100 text-blue-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {task.status}
                  </span>
                  <div className="space-x-1">
                    <button
                      onClick={() => updateTaskStatus(task.id, 'in-progress')}
                      disabled={task.status === 'completed'}
                      className="bg-blue-500 text-white px-2 py-1 rounded text-xs hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      In Progress
                    </button>
                    <button
                      onClick={() => updateTaskStatus(task.id, 'completed')}
                      disabled={task.status === 'completed'}
                      className="bg-green-500 text-white px-2 py-1 rounded text-xs hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      Complete
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {tasks.length === 0 && (
              <p className="text-gray-500 text-center py-4">No tasks assigned yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceTaskManagement;