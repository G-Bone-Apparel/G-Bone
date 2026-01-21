import React from 'react';

const Performance = () => {
  // Mock data - in real app, this would come from API
  const performanceData = {
    ticketsResolved: 45,
    ordersProcessed: 120,
    attendance: '95%',
    rating: '4.8/5',
    salary: 'To be implemented'
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Performance Metrics</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.entries(performanceData).map(([key, value]) => (
          <div key={key} className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="font-semibold capitalize text-lg mb-2">
              {key.replace(/([A-Z])/g, ' $1')}
            </h3>
            <p className="text-2xl font-bold text-blue-600">{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Performance;