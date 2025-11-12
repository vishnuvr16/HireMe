import React, { useState, useEffect } from "react";
import ResultsContent from "@/components/quiz/admin/ResultsContent";
import UsersContent from "@/components/quiz/admin/UsersContent";
import QuestionsContent from "@/components/quiz/admin/QuestionsContent";
import AddQuestionContent from "@/components/quiz/admin/AddQuestionsContent";
import DashboardContent from "@/components/quiz/admin/DashboardContent";
import DashboardLayout from "@/components/DashboardLayout";

const dashboardStats = {
    totalQuizzes: 156,
    completedQuizzes: 89,
    totalUsers: 78,
    averageScore: 72,
    quizzesByField: [
      { field: "Computer Science", count: 45 },
      { field: "Data Science", count: 38 },
      { field: "Web Development", count: 22 },
    ],
    quizzesByDifficulty: [
      { difficulty: "Beginner", count: 52 },
      { difficulty: "Intermediate", count: 68 },
      { difficulty: "Advanced", count: 36 },
    ],
  };
  

// Main Quiz Admin Dashboard Component
const QuizAdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("results");
  const [loading, setLoading] = useState(false);
  
  // Handle logout
  const handleLogout = () => {
    // In a real app, this would clear session/token and redirect
    alert("Logging out...");
    // window.location.href = "/login";
  };

  return (
    <DashboardLayout>
        <div className="min-h-screen  flex justify-center items-center p-5">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-7xl p-6">
        <h1 className="text-2xl font-bold text-blue-900 text-center pb-3 border-b-2 border-blue-900 mb-5">
          Quiz Admin Dashboard
        </h1>
        
        {/* Navigation */}
        <div className="flex justify-center flex-wrap gap-3">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`px-4 py-2 rounded-md font-bold transition-all ${
              activeTab === "dashboard" ? "bg-blue-900 text-white" : "bg-blue-50 text-blue-900 hover:bg-blue-100"
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab("results")}
            className={`px-4 py-2 rounded-md font-bold transition-all ${
              activeTab === "results" ? "bg-blue-900 text-white" : "bg-blue-50 text-blue-900 hover:bg-blue-100"
            }`}
          >
            View Results
          </button>
          <button
            onClick={() => setActiveTab("users")}
            className={`px-4 py-2 rounded-md font-bold transition-all ${
              activeTab === "users" ? "bg-blue-900 text-white" : "bg-blue-50 text-blue-900 hover:bg-blue-100"
            }`}
          >
            View Users
          </button>
          <button
            onClick={() => setActiveTab("add-question")}
            className={`px-4 py-2 rounded-md font-bold transition-all ${
              activeTab === "add-question" ? "bg-blue-900 text-white" : "bg-blue-50 text-blue-900 hover:bg-blue-100"
            }`}
          >
            Add Question
          </button>
          <button
            onClick={() => setActiveTab("questions")}
            className={`px-4 py-2 rounded-md font-bold transition-all ${
              activeTab === "questions" ? "bg-blue-900 text-white" : "bg-blue-50 text-blue-900 hover:bg-blue-100"
            }`}
          >
            Question Bank
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-md font-bold bg-blue-50 text-blue-900 hover:bg-blue-100 transition-all"
          >
            Logout
          </button>
        </div>
        
        <div className="mt-6">
          {activeTab === "dashboard" && <DashboardContent stats={dashboardStats} />}
          {activeTab === "results" && <ResultsContent />}
          {activeTab === "users" && <UsersContent />}
          {activeTab === "questions" && <QuestionsContent />}
          {activeTab === "add-question" && <AddQuestionContent />}
        </div>
      </div>
    </div>
    </DashboardLayout>
  );
};

export default QuizAdminDashboard;