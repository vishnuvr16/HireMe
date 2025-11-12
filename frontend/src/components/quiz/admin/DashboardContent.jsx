import React,{useState,useEffect} from "react";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from "chart.js";
import { Bar, Pie } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const DashboardContent = ({ stats }) => {
    
  const quizzesByFieldData = {
      labels: stats.quizzesByField.map(item => item.field),
      datasets: [
        {
          label: "Quizzes by Field",
          data: stats.quizzesByField.map(item => item.count),
          backgroundColor: [
            "rgba(59, 130, 246, 0.6)",
            "rgba(16, 185, 129, 0.6)",
            "rgba(249, 115, 22, 0.6)",
          ],
          borderColor: [
            "rgba(59, 130, 246, 1)",
            "rgba(16, 185, 129, 1)",
            "rgba(249, 115, 22, 1)",
          ],
          borderWidth: 1,
        },
      ],
    };
    const mockResults = [
      {
        id: "1",
        name: "John Doe",
        email: "john@example.com",
        field: "Computer Science",
        difficulty: "Intermediate",
        score: 8,
        total: 10,
        date: "2023-03-15",
        is_valid: true,
      },
      {
        id: "2",
        name: "Jane Smith",
        email: "jane@example.com",
        field: "Data Science",
        difficulty: "Advanced",
        score: 7,
        total: 10,
        date: "2023-03-14",
        is_valid: true,
      },
      {
        id: "3",
        name: "Bob Johnson",
        email: "bob@example.com",
        field: "Web Development",
        difficulty: "Beginner",
        score: 5,
        total: 10,
        date: "2023-03-13",
        is_valid: false,
      },
      {
        id: "4",
        name: "Alice Brown",
        email: "alice@example.com",
        field: "Computer Science",
        difficulty: "Intermediate",
        score: 9,
        total: 10,
        date: "2023-03-12",
        is_valid: true,
      },
      {
        id: "5",
        name: "Charlie Wilson",
        email: "charlie@example.com",
        field: "Data Science",
        difficulty: "Beginner",
        score: 6,
        total: 10,
        date: "2023-03-11",
        is_valid: true,
      },
    ];
  
    const quizzesByDifficultyData = {
      labels: stats.quizzesByDifficulty.map(item => item.difficulty),
      datasets: [
        {
          label: "Quizzes by Difficulty",
          data: stats.quizzesByDifficulty.map(item => item.count),
          backgroundColor: [
            "rgba(16, 185, 129, 0.6)",
            "rgba(59, 130, 246, 0.6)",
            "rgba(249, 115, 22, 0.6)",
          ],
          borderColor: [
            "rgba(16, 185, 129, 1)",
            "rgba(59, 130, 246, 1)",
            "rgba(249, 115, 22, 1)",
          ],
          borderWidth: 1,
        },
      ],
    };
  
    return (
      <div>
        <h2 className="text-xl font-semibold text-blue-900 mb-4">Dashboard Overview</h2>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow border-l-4 border-blue-500">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-100 mr-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <div>
                <p className="text-gray-500 text-sm">Total Quizzes</p>
                <p className="text-2xl font-bold text-gray-800">{stats.totalQuizzes}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow border-l-4 border-green-500">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100 mr-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-gray-500 text-sm">Completed</p>
                <p className="text-2xl font-bold text-gray-800">{stats.completedQuizzes}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow border-l-4 border-purple-500">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-purple-100 mr-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <div>
                <p className="text-gray-500 text-sm">Total Users</p>
                <p className="text-2xl font-bold text-gray-800">{stats.totalUsers}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow border-l-4 border-yellow-500">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-yellow-100 mr-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
                </svg>
              </div>
              <div>
                <p className="text-gray-500 text-sm">Avg. Score</p>
                <p className="text-2xl font-bold text-gray-800">{stats.averageScore}%</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Quizzes by Field</h3>
            <div className="h-64">
              <Bar 
                data={quizzesByFieldData} 
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      display: false,
                    }
                  }
                }}
              />
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Quizzes by Difficulty</h3>
            <div className="h-64">
              <Pie 
                data={quizzesByDifficultyData} 
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                }}
              />
            </div>
          </div>
        </div>
        
        {/* Recent Activity */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {mockResults.slice(0, 3).map((result) => (
              <div key={result.id} className="flex items-center p-3 border-b">
                <div className="flex-shrink-0 mr-4">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <span className="text-blue-800 font-semibold">{result.name.charAt(0)}</span>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="font-medium">{result.name} completed {result.field} quiz</p>
                  <p className="text-sm text-gray-500">Score: {result.score}/{result.total} • {result.date}</p>
                </div>
                <div>
                  {result.is_valid ? (
                    <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                      Valid
                    </span>
                  ) : (
                    <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-semibold">
                      Invalid
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

export default DashboardContent;