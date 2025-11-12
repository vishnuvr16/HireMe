
import React, { useContext, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AuthContext } from '@/contexts/AuthContext';
import ProgressBar from '@/components/ProgressBar';
import api from '@/services/api';
import DashboardLayout from '@/components/DashboardLayout';

const SelectField = () => {
  const [fields, setFields] = useState([]);
  const [domain, setDomain] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useContext(AuthContext);
  const params = useParams();
  const domainId = params?.id;
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch domain details
        const domainResponse = await api.get(`/domains/${domainId}`);
        console.log(domainResponse.data[0])
        setDomain(domainResponse.data[0]);
        
        // Fetch fields for the domain
        const fieldsResponse = await api.get(`/domains/${domainId}/fields`);
        console.log(fieldsResponse)
        setFields(fieldsResponse.data);
      } catch (error) {
        setError('Failed to load fields. Please try again later.');
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (domainId) {
      fetchData();
    }
  }, [domainId]);

  const handleFieldSelect = (fieldId) => {
    navigate(`/difficulty/${fieldId}`);
  };

  if (!user) {
    navigate('/login');
    return null;
  }

  return (
    <DashboardLayout>
        <div className="min-h-screen bg-gray-50">
      <ProgressBar currentStep={2} />
      
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Select Your Field of Interest</h1>
          {domain && (
            <p className="mt-2 text-gray-600">Domain: <span className="font-medium">{domain.name}</span></p>
          )}
        </div>
        
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {fields.map((field) => (
              <div
                key={field.id}
                className="bg-white rounded-lg shadow hover:shadow-md transition-shadow duration-300 cursor-pointer"
                onClick={() => handleFieldSelect(field.id)}
              >
                <div className="p-4 flex flex-col items-center">
                  <div className="bg-blue-50 p-3 rounded-full mb-3 text-blue-600">
                    <i className={field.icon}></i>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 text-center">{field.name}</h3>
                </div>
              </div>
            ))}
          </div>
        )}
        
        <div className="mt-8 flex justify-center">
          <button
            onClick={() => navigate('/')}
            className="flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Domains
          </button>
        </div>
      </div>
    </div>
    </DashboardLayout>
  );
};

export default SelectField;
