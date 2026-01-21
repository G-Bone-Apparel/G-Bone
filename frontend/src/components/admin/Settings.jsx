import React, { useState } from 'react';

const Settings = () => {
  const [settings, setSettings] = useState({
    siteName: 'E-Commerce Store',
    emailNotifications: true,
    smtpServer: 'smtp.gmail.com',
    stripeEnabled: true,
    maintenanceMode: false
  });

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">System Settings</h1>
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Site Name</label>
            <input
              type="text"
              value={settings.siteName}
              onChange={(e) => handleSettingChange('siteName', e.target.value)}
              className="w-full p-2 border rounded"
            />
          </div>
          
          <div className="flex items-center justify-between">
            <span>Email Notifications</span>
            <input
              type="checkbox"
              checked={settings.emailNotifications}
              onChange={(e) => handleSettingChange('emailNotifications', e.target.checked)}
              className="h-5 w-5"
            />
          </div>

          <div className="flex items-center justify-between">
            <span>Stripe Payment Gateway</span>
            <input
              type="checkbox"
              checked={settings.stripeEnabled}
              onChange={(e) => handleSettingChange('stripeEnabled', e.target.checked)}
              className="h-5 w-5"
            />
          </div>

          <div className="flex items-center justify-between">
            <span>Maintenance Mode</span>
            <input
              type="checkbox"
              checked={settings.maintenanceMode}
              onChange={(e) => handleSettingChange('maintenanceMode', e.target.checked)}
              className="h-5 w-5"
            />
          </div>

          <button className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600">
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;