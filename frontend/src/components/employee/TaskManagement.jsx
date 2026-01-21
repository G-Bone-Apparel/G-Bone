// D:\ecommerence ashia\project1\frontend\src\components\employee\TaskManagement.jsx
import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, where, updateDoc, doc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../contexts/AuthContext';

const TaskManagement = () => {
  const { currentUser } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) fetchTasks();
  }, [currentUser]);

  const fetchTasks = async () => {
    try {
      const q = query(collection(db, "tasks"), where("assignedTo", "==", currentUser.uid));
      const querySnapshot = await getDocs(q);
      const tasksData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTasks(tasksData);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDueDate = (dueDate) => {
    if (!dueDate) return 'No due date';
    
    if (dueDate.toDate && typeof dueDate.toDate === 'function') {
      return dueDate.toDate().toLocaleDateString();
    }
    
    try {
      const date = new Date(dueDate);
      return isNaN(date.getTime()) ? dueDate : date.toLocaleDateString();
    } catch (error) {
      return dueDate;
    }
  };

  const updateTaskStatus = async (taskId, status) => {
    try {
      await updateDoc(doc(db, "tasks", taskId), {
        status: status,
        updatedAt: new Date()
      });
      fetchTasks();
      alert('Task status updated!');
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  if (loading) return <div className="text-center py-8">Loading tasks...</div>;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">My Tasks</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tasks.map(task => (
          <div key={task.id} className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="font-semibold text-lg mb-2">{task.title}</h3>
            <p className="text-gray-600 mb-4">{task.description}</p>
            
            <div className="space-y-2 mb-4">
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Priority:</span>
                <span className={`text-sm ${
                  task.priority === 'high' ? 'text-red-600' : 
                  task.priority === 'medium' ? 'text-yellow-600' : 
                  'text-green-600'
                }`}>
                  {task.priority}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Due Date:</span>
                <span className="text-sm">{formatDueDate(task.dueDate)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Status:</span>
                <span className={`text-sm ${
                  task.status === 'completed' ? 'text-green-600' :
                  task.status === 'in-progress' ? 'text-blue-600' :
                  'text-yellow-600'
                }`}>
                  {task.status}
                </span>
              </div>
            </div>

            <div className="flex space-x-2">
              <button
                onClick={() => updateTaskStatus(task.id, 'in-progress')}
                disabled={task.status === 'completed'}
                className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                Start
              </button>
              <button
                onClick={() => updateTaskStatus(task.id, 'completed')}
                disabled={task.status === 'completed'}
                className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                Complete
              </button>
            </div>
          </div>
        ))}
        
        {tasks.length === 0 && (
          <div className="col-span-full text-center py-8">
            <p className="text-gray-500 text-lg">No tasks assigned to you yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskManagement;