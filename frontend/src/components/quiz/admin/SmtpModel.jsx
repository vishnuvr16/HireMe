import React,{useState,useEffect} from "react";


const SmtpModal = ({ isOpen, onClose }) => {
  const [smtpConfig, setSmtpConfig] = useState(mockSmtpConfig);
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [response, setResponse] = useState(null);

  // Update config field
  const updateConfig = (field, value) => {
    setSmtpConfig((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Test SMTP connection
  const testConnection = () => {
    setTesting(true);
    setResponse(null);

    // Simulate API call
    setTimeout(() => {
      setTesting(false);
      setResponse({
        success: true,
        message: "Connection successful! Test email sent.",
      });
    }, 1500);
  };

  // Save SMTP configuration
  const saveConfig = () => {
    setSaving(true);
    setResponse(null);

    // Simulate API call
    setTimeout(() => {
      setSaving(false);
      setResponse({
        success: true,
        message: "SMTP configuration saved successfully!",
      });

      // Close modal after success
      setTimeout(() => {
        onClose();
      }, 2000);
    }, 1500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-lg">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-bold">SMTP Configuration</h2>
          <button 
            className="text-gray-500 hover:text-gray-700"
            onClick={onClose}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        <div className="p-4">
          <div className="grid gap-4">
            <div>
              <label htmlFor="smtpHost" className="block text-sm font-medium text-gray-700 mb-1">SMTP Host</label>
              <input
                id="smtpHost"
                value={smtpConfig.host}
                onChange={(e) => updateConfig("host", e.target.value)}
                placeholder="e.g. smtp.gmail.com"
                className="w-full p-2 border rounded-md"
              />
            </div>

            <div>
              <label htmlFor="smtpPort" className="block text-sm font-medium text-gray-700 mb-1">SMTP Port</label>
              <input
                id="smtpPort"
                value={smtpConfig.port}
                onChange={(e) => updateConfig("port", e.target.value)}
                placeholder="e.g. 587"
                className="w-full p-2 border rounded-md"
              />
            </div>

            <div>
              <label htmlFor="smtpUsername" className="block text-sm font-medium text-gray-700 mb-1">Username</label>
              <input
                id="smtpUsername"
                value={smtpConfig.username}
                onChange={(e) => updateConfig("username", e.target.value)}
                placeholder="Your email address"
                className="w-full p-2 border rounded-md"
              />
            </div>

            <div>
              <label htmlFor="smtpPassword" className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                id="smtpPassword"
                type="password"
                value={smtpConfig.password}
                onChange={(e) => updateConfig("password", e.target.value)}
                placeholder="Your password or app password"
                className="w-full p-2 border rounded-md"
              />
            </div>

            <div>
              <label htmlFor="smtpFrom" className="block text-sm font-medium text-gray-700 mb-1">From Email</label>
              <input
                id="smtpFrom"
                value={smtpConfig.from_email}
                onChange={(e) => updateConfig("from_email", e.target.value)}
                placeholder="noreply@yourdomain.com"
                className="w-full p-2 border rounded-md"
              />
            </div>

            <div>
              <label htmlFor="smtpFromName" className="block text-sm font-medium text-gray-700 mb-1">From Name</label>
              <input
                id="smtpFromName"
                value={smtpConfig.from_name}
                onChange={(e) => updateConfig("from_name", e.target.value)}
                placeholder="Your Organization Name"
                className="w-full p-2 border rounded-md"
              />
            </div>

            <div>
              <label htmlFor="smtpEncryption" className="block text-sm font-medium text-gray-700 mb-1">Encryption</label>
              <select
                id="smtpEncryption"
                value={smtpConfig.encryption}
                onChange={(e) => updateConfig("encryption", e.target.value)}
                className="w-full p-2 border rounded-md"
              >
                <option value="tls">TLS</option>
                <option value="ssl">SSL</option>
                <option value="none">None</option>
              </select>
            </div>
          </div>

          {/* Response Message */}
          {response && (
            <div
              className={`p-3 mt-4 rounded-md ${response.success ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
            >
              {response.message}
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-2 mt-6">
            <button 
              onClick={testConnection} 
              disabled={testing || saving}
              className={`px-4 py-2 border rounded-md hover:bg-gray-50 ${(testing || saving) ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {testing ? "Testing..." : "Test Connection"}
            </button>
            <button 
              onClick={saveConfig} 
              disabled={testing || saving}
              className={`px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-800 ${(testing || saving) ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {saving ? "Saving..." : "Save Configuration"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmtpModal;