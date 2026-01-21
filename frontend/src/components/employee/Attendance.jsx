// D:\ecommerence ashia\project1\frontend\src\components\employee\Attendance.jsx
import React, { useState, useEffect } from 'react';
import { collection, addDoc, query, where, getDocs, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../contexts/AuthContext';

const Attendance = () => {
  const { currentUser } = useAuth();
  const [attendanceMarked, setAttendanceMarked] = useState(false);
  const [attendanceTime, setAttendanceTime] = useState(null);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) {
      checkTodayAttendance();
    }
  }, [currentUser]);

  const checkTodayAttendance = async () => {
    if (!currentUser) return;
    
    try {
      const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD format
      console.log('Checking attendance for:', today);
      
      const q = query(
        collection(db, "attendance"), 
        where("employeeId", "==", currentUser.uid),
        where("date", "==", today)
      );
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const attendanceData = querySnapshot.docs[0].data();
        console.log('Found attendance:', attendanceData);
        setTodayAttendance(attendanceData);
        setAttendanceMarked(true);
        
        // Handle both timestamp formats
        if (attendanceData.timestamp && attendanceData.timestamp.toDate) {
          setAttendanceTime(attendanceData.timestamp.toDate());
        } else if (attendanceData.timestamp) {
          setAttendanceTime(new Date(attendanceData.timestamp));
        } else {
          setAttendanceTime(new Date());
        }
      } else {
        console.log('No attendance found for today');
        setTodayAttendance(null);
        setAttendanceMarked(false);
      }
    } catch (error) {
      console.error("Error checking attendance:", error);
    } finally {
      setLoading(false);
    }
  };

  const markAttendance = async () => {
    if (!currentUser) {
      alert('Please log in to mark attendance');
      return;
    }

    try {
      const timestamp = new Date();
      const today = timestamp.toLocaleDateString('en-CA');
      
      // Double check if attendance already marked
      const q = query(
        collection(db, "attendance"), 
        where("employeeId", "==", currentUser.uid),
        where("date", "==", today)
      );
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        alert('Attendance already marked for today!');
        return;
      }

      const attendanceData = {
        employeeId: currentUser.uid,
        employeeName: currentUser.email,
        employeeEmail: currentUser.email,
        date: today,
        timestamp: serverTimestamp(), // Use server timestamp for consistency
        status: 'present',
        createdAt: serverTimestamp()
      };

      console.log('Marking attendance:', attendanceData);
      
      await addDoc(collection(db, "attendance"), attendanceData);
      
      setAttendanceMarked(true);
      setAttendanceTime(timestamp);
      setTodayAttendance(attendanceData);
      
      alert('Attendance marked successfully!');
      
    } catch (error) {
      console.error("Error marking attendance:", error);
      alert('Error marking attendance: ' + error.message);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-4">
        <div className="text-center">Loading attendance...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Attendance System</h1>
      <div className="bg-white p-6 rounded-lg shadow-md max-w-md mx-auto">
        <div className="text-center">
          <p className="mb-4 text-gray-600">Mark your daily attendance (One time per day)</p>
          
          {attendanceTime && (
            <div className="mb-4 p-3 bg-green-50 rounded-lg border border-green-200">
              <p className="text-green-600 font-semibold">
                ✅ Attendance marked today
              </p>
              <p className="text-sm text-green-500 mt-1">
                Time: {attendanceTime.toLocaleTimeString()}
              </p>
              <p className="text-sm text-green-500">
                Date: {attendanceTime.toLocaleDateString()}
              </p>
            </div>
          )}

          <button
            onClick={markAttendance}
            disabled={todayAttendance}
            className={`px-6 py-3 rounded-lg font-semibold w-full transition duration-300 ${
              todayAttendance 
                ? 'bg-gray-400 text-white cursor-not-allowed' 
                : 'bg-blue-500 text-white hover:bg-blue-600 transform hover:scale-105'
            }`}
          >
            {todayAttendance ? 'Attendance Already Marked' : 'Mark Attendance'}
          </button>
          
          {!todayAttendance && (
            <p className="text-gray-500 mt-4 text-sm">
              Click the button above to mark your attendance for today.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Attendance;