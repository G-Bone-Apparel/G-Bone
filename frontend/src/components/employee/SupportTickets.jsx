import React from 'react';

const SupportTickets = () => {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Support Tickets</h1>
      <div className="bg-white p-6 rounded-lg shadow-md">
        <p>Customer support ticket management system for employees.</p>
        <div className="mt-4 p-4 bg-gray-100 rounded">
          <h3 className="font-semibold">Employee capabilities:</h3>
          <ul className="list-disc list-inside mt-2">
            <li>View assigned tickets</li>
            <li>Reply to customer queries</li>
            <li>Update ticket status</li>
            <li>Escalate to admin if needed</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default SupportTickets;