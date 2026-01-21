// D:\ecommerence ashia\project1\frontend\src\components\admin\PerformanceReports.jsx
import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../firebase';

const PerformanceReports = () => {
  const [employees, setEmployees] = useState([]);
  const [performanceData, setPerformanceData] = useState({});

  useEffect(() => {
    fetchEmployeesAndPerformance();
  }, []);

  const fetchEmployeesAndPerformance = async () => {
    try {
      const q = query(collection(db, "users"), where("role", "in", ["employee", "admin"]));
      const querySnapshot = await getDocs(q);
      const employeesData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setEmployees(employeesData);

      // Fetch performance data for each employee
      const performance = {};
      for (const employee of employeesData) {
        const tasksQuery = query(collection(db, "tasks"), where("assignedTo", "==", employee.id));
        const tasksSnapshot = await getDocs(tasksQuery);
        
        const totalTasks = tasksSnapshot.size;
        const completedTasks = tasksSnapshot.docs.filter(doc => doc.data().status === 'completed').length;
        
        performance[employee.id] = {
          totalTasks,
          completedTasks,
          completionRate: totalTasks > 0 ? (completedTasks / totalTasks * 100).toFixed(1) : 0
        };
      }
      setPerformanceData(performance);
    } catch (error) {
      console.error("Error fetching performance data:", error);
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Employee Performance Reports</h1>
      
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Tasks</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Completed</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Completion Rate</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Performance</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {employees.map(employee => {
              const perf = performanceData[employee.id] || { totalTasks: 0, completedTasks: 0, completionRate: 0 };
              return (
                <tr key={employee.id}>
                  <td className="px-6 py-4 whitespace-nowrap">{employee.firstName} {employee.lastName}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{employee.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{perf.totalTasks}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{perf.completedTasks}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{perf.completionRate}%</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded text-xs ${
                      perf.completionRate >= 80 ? 'bg-green-100 text-green-800' :
                      perf.completionRate >= 60 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {perf.completionRate >= 80 ? 'Excellent' :
                       perf.completionRate >= 60 ? 'Good' :
                       'Needs Improvement'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PerformanceReports;