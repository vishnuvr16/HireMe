import DashboardLayout from '@/components/DashboardLayout';
import api from '@/services/api';
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const QuizResults = () => {
  const [attempt, setAttempt] = useState(null);
  const [userAnswers, setUserAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showConfetti, setShowConfetti] = useState(true);
  
  const { id } = useParams();
  const navigate = useNavigate();
  
  useEffect(() => {
    // Check if user is logged in
    const isLoggedIn = localStorage.getItem('user') !== null;
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }
    
    // Fetch quiz attempt details
    const fetchAttemptData = async () => {
      try {
        const attemptResponse = await api.get(`/quiz-attempts/${id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        
        const attemptData = await attemptResponse.data.attempt;
        // Check if attempt belongs to current user
        const storedUser = JSON.parse(localStorage.getItem('user'));
        if (attemptData.user_id !== storedUser.id) {
          throw new Error('Invalid quiz attempt');
        }
        
        const answersResponse = await api.get(`/user-answers/${id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        const answersData = await answersResponse.data.answers;
        setAttempt(attemptData);
        setUserAnswers(answersData);
        
        // Hide confetti after 5 seconds
        setTimeout(() => {
          setShowConfetti(false);
        }, 5000);
      } catch (err) {
        setError(err.message);
        setTimeout(() => navigate('/select-domain'), 3000);
      } finally {
        setLoading(false);
      }
    };
    
    fetchAttemptData();
  }, [id, navigate]);
  
  // Calculate score percentage
  const calculateScore = () => {
    if (!attempt || !attempt.is_valid) return 0;
    return Math.round((attempt.correct_answers / attempt.total_questions) * 100);
  };
  
  // Confetti component
  const Confetti = () => {
    return (
      <div className="fixed inset-0 pointer-events-none z-50">
        {Array.from({ length: 100 }).map((_, index) => (
          <div
            key={index}
            className="absolute animate-confetti"
            style={{
              left: `${Math.random() * 100}%`,
              top: `-5%`,
              width: `${Math.random() * 10 + 5}px`,
              height: `${Math.random() * 10 + 5}px`,
              background: `hsl(${Math.random() * 360}, 100%, 50%)`,
              borderRadius: '50%',
              animation: `fall ${Math.random() * 3 + 2}s linear forwards`,
              animationDelay: `${Math.random() * 5}s`,
            }}
          />
        ))}
      </div>
    );
  };
  
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-t-blue-500 border-blue-200 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Processing your results...</p>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="flex flex-col justify-center items-center h-screen bg-gray-50">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="bg-red-100 text-red-600 p-6 rounded-lg border-l-4 border-red-600 shadow-md max-w-md w-full"
        >
          <div className="flex items-center mb-3">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="font-bold text-lg">Error</h3>
          </div>
          <p>{error}</p>
          <p className="mt-4 text-sm opacity-75">Redirecting to domain selection...</p>
        </motion.div>
      </div>
    );
  }
  
  const scorePercentage = calculateScore();
  
  return (
    <DashboardLayout>
      {showConfetti && attempt.is_valid && <Confetti />}
      
      <div className="font-['Segoe_UI',Tahoma,Geneva,Verdana,sans-serif] bg-gray-50 text-gray-800 leading-relaxed min-h-screen py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          {/* Success Message */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className={`mb-8 p-6 rounded-xl shadow-md text-center ${
              attempt.is_valid 
                ? 'bg-gradient-to-r from-green-50 to-teal-50 border border-green-100' 
                : 'bg-gradient-to-r from-red-50 to-orange-50 border border-red-100'
            }`}
          >
            <div className="inline-flex justify-center items-center w-16 h-16 mb-4 rounded-full bg-white shadow-sm">
              {attempt.is_valid ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </div>
            
            <h2 className={`text-2xl font-bold mb-2 ${attempt.is_valid ? 'text-green-600' : 'text-red-600'}`}>
              {attempt.is_valid ? 'Quiz Submitted Successfully!' : 'Quiz Submission Invalid'}
            </h2>
            
            <p className="text-gray-600">
              {attempt.is_valid 
                ? 'Your answers have been recorded and evaluated.' 
                : 'This quiz attempt was invalidated due to tab switching or other violations.'}
            </p>
          </motion.div>
          
          {/* Results Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white rounded-xl shadow-lg overflow-hidden mb-8"
          >
            <div className="p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6 pb-2 border-b">Quiz Details</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="flex items-start">
                  <div className="p-3 rounded-lg bg-blue-50 text-blue-600 mr-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-sm text-gray-500 font-medium">Field</h4>
                    <p className="text-lg font-semibold text-gray-800">{attempt.field_name}</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="p-3 rounded-lg bg-purple-50 text-purple-600 mr-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-sm text-gray-500 font-medium">Difficulty</h4>
                    <p className="text-lg font-semibold text-gray-800">{attempt.difficulty_name}</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="p-3 rounded-lg bg-indigo-50 text-indigo-600 mr-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-sm text-gray-500 font-medium">Date</h4>
                    <p className="text-lg font-semibold text-gray-800">
                      {new Date(attempt.created_at).toLocaleDateString('en-US', { 
                        month: 'long', 
                        day: 'numeric', 
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className={`p-3 rounded-lg mr-4 ${
                    attempt.is_valid ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                  }`}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-sm text-gray-500 font-medium">Status</h4>
                    <p className={`inline-flex text-sm font-semibold px-3 py-1 rounded-full ${
                      attempt.is_valid 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {attempt.is_valid ? 'Valid' : 'Invalid'}
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Score and Progress Section */}
              {attempt.is_valid && (
                <div className="bg-gray-50 rounded-lg p-6 mb-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <h4 className="text-sm text-gray-500 font-medium mb-1">Questions</h4>
                      <div className="flex items-center">
                        <span className="text-3xl font-bold text-gray-800">{userAnswers.length}</span>
                        <span className="text-lg text-gray-500 ml-1">/ {attempt.total_questions}</span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">attempted</p>
                    </div>
                  </div>
                  
                </div>
              )}
              
              {!attempt.is_valid && (
                <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-md">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <svg className="h-6 w-6 text-red-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <h3 className="text-md font-medium text-red-800">Invalid Attempt</h3>
                      <div className="mt-2 text-sm text-red-700">
                        <p>This quiz attempt was invalidated due to one of the following reasons:</p>
                        <ul className="list-disc list-inside mt-1">
                          <li>Tab switching detected</li>
                          <li>Browser navigation during the quiz</li>
                          <li>Session timeout</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>

        </div>
      </div>
    </DashboardLayout>
  );
};

// Add this to your CSS or tailwind.config.js
// @keyframes fall {
//   from { transform: translateY(0) rotate(0deg); }
//   to { transform: translateY(100vh) rotate(360deg); }
// }
// .animate-confetti {
//   animation: fall 5s linear forwards;
// }

export default QuizResults;