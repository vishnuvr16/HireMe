"use client"

import { useState, useEffect, useContext } from "react"
import { Link } from "react-router-dom"
import DashboardLayout from "../components/DashboardLayout"
import { AuthContext } from "../contexts/AuthContext"
import Modal from "../components/Modal.jsx"
import api from "../services/api"
import { BarChart, Calendar, Clock, Award, Zap, BookOpen, Users } from "lucide-react"

const DashboardPage = () => {
  const { user } = useContext(AuthContext)
  const [upcomingInterviews, setUpcomingInterviews] = useState([])
  const [completedInterviews, setCompletedInterviews] = useState(0)
  const [loading, setLoading] = useState(true)
  const [selectedInterview, setSelectedInterview] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch upcoming interviews
        const upcomingResponse = await api.get("/upcoming-interviews")
        console.log("interviews", upcomingResponse.data)
        setUpcomingInterviews(upcomingResponse.data.interviews)

        // Fetch all interviews to count completed ones
        const allInterviewsResponse = await api.get("/interviews")
        const completedCount = allInterviewsResponse.data.interviews.filter(
          (interview) => interview.status === "completed",
        ).length
        setCompletedInterviews(completedCount)

        setLoading(false)
      } catch (error) {
        console.error("Error fetching dashboard data:", error)
        setLoading(false)
      }
    }

    fetchDashboardData()

    // Update current time every minute
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date())
    }, 60000)

    return () => clearInterval(timeInterval)
  }, [user.id])

  // Function to check if an interview is within 5 minutes of starting
  const isInterviewActive = (startTime, date) => {
    const interviewDate = new Date(date)
    const [hours, minutes] = startTime.split(":").map(Number)

    interviewDate.setHours(hours, minutes, 0, 0)

    // Get time difference in minutes
    const timeDiff = (interviewDate - currentTime) / (1000 * 60)

    // If time difference is less than or equal to 5 minutes and not in the past
    return timeDiff <= 5  // Active up to 5 min before and 60 min after start time
  }

  // Function to handle opening the modal with interview details
  const handleViewDetails = (interview) => {
    setSelectedInterview(interview)
    setShowModal(true)
  }

  // Function to close the modal
  const handleCloseModal = () => {
    setShowModal(false)
    setSelectedInterview(null)
  }

  // Get greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return "Good morning"
    if (hour < 18) return "Good afternoon"
    return "Good evening"
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header with greeting and schedule button */}
        <div className="bg-gradient-to-r from-gray-700 to-gray-800 rounded-lg shadow-lg p-6 text-white">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold mb-2">
                {getGreeting()}, {user?.name}!
              </h1>
              <p className="text-indigo-100">
                {upcomingInterviews.length > 0
                  ? `You have ${upcomingInterviews.length} upcoming interview${upcomingInterviews.length > 1 ? "s" : ""}.`
                  : "You don't have any upcoming interviews."}
              </p>
            </div>
            <Link to="/schedule">
              <button className="px-4 py-2 rounded-md bg-gray-50 text-black hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-indigo-600 transition-colors flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Schedule Interview
              </button>
            </Link>
          </div>
        </div>

        {/* Stats cards */}
        <div className="grid gap-6 grid-cols-2">
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 border-l-4 border-indigo-500">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Upcoming Interviews</h3>
              <Calendar className="h-5 w-5 text-indigo-500" />
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{upcomingInterviews.length}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {upcomingInterviews.length > 0
                ? `Next: ${new Date(upcomingInterviews[0].date).toLocaleDateString()} at ${upcomingInterviews[0].start_time}`
                : "No upcoming interviews"}
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Completed Interviews</h3>
              <Award className="h-5 w-5 text-green-500" />
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{completedInterviews}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {completedInterviews > 0 ? "" : "No completed interviews yet"}
            </p>
          </div>

        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Upcoming Interviews */}
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">Upcoming Interviews</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Your scheduled interviews for the next 7 days</p>
            </div>
            <div className="p-6">
              {loading ? (
                <div className="flex justify-center py-8">
                  <svg
                    className="animate-spin h-8 w-8 text-indigo-600"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                </div>
              ) : upcomingInterviews.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">No upcoming interviews</p>
                  <Link to="/schedule">
                    <button className="mt-4 px-4 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
                      Schedule Interview
                    </button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {upcomingInterviews.map((interview) => {
                    // Determine which user to show based on the current user's role
                    const isCandidate = user?.role === "candidate"
                    const otherPerson = isCandidate ? interview.interviewer : interview.candidate
                    const interviewActive = isInterviewActive(interview.start_time, interview.date)

                    return (
                      <div
                        key={interview.id}
                        className="flex items-start gap-4 rounded-lg border border-gray-200 dark:border-gray-700 p-4 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors"
                      >
                        <div className="h-10 w-10 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-300">
                          <span className="font-medium">{otherPerson?.name?.[0] || "U"}</span>
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between">
                            <p className="font-medium text-gray-900 dark:text-white">{interview.title}</p>
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleViewDetails(interview)}
                                className="px-3 py-1 text-sm rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                              >
                                View Details
                              </button>
                              {interviewActive ? (
                                <Link to={`/interview/${interview.id}`}>
                                  <button className="px-3 py-1 text-sm rounded-md bg-indigo-600 text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
                                    Join
                                  </button>
                                </Link>
                              ) : (
                                <button
                                  disabled
                                  className="px-3 py-1 text-sm rounded-md bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed"
                                  title="Interview will be active 5 minutes before start time"
                                >
                                  Join
                                </button>
                              )}
                            </div>
                          </div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            with {otherPerson?.name || "Unknown User"}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {new Date(interview.date).toLocaleDateString()} • {interview.start_time} -{" "}
                            {interview.end_time}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Interview Tips & Resources (replacing Recent Activity) */}
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">Interview Resources</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Tips and resources to help you succeed</p>
            </div>
            <div className="p-6">
              <div className="mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-4 rounded-lg border border-blue-100 dark:border-blue-800">
                <div className="flex items-center mb-3">
                  <Zap className="h-5 w-5 text-amber-500 mr-2" />
                  <h4 className="font-medium text-gray-900 dark:text-white">Quick Tips</h4>
                </div>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                  <li className="flex items-start">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-indigo-500 mt-1.5 mr-2"></span>
                    Test your camera and microphone before the interview starts
                  </li>
                  <li className="flex items-start">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-indigo-500 mt-1.5 mr-2"></span>
                    Find a quiet space with good lighting and minimal distractions
                  </li>
                  <li className="flex items-start">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-indigo-500 mt-1.5 mr-2"></span>
                    Have a notepad ready to jot down important points
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal show={showModal} onClose={handleCloseModal} interview={selectedInterview} />
    </DashboardLayout>
  )
}

export default DashboardPage

