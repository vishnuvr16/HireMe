import React from "react"
import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  BarChart,
  PieChart,
  Calendar,
  Users,
  CheckCircle,
  Clock,
  AlertCircle,
  UserPlus,
  CalendarPlus,
  ArrowRight,
  LayoutDashboard,
  ListChecks,
  Zap,
} from "lucide-react"
import { Bar, Pie } from "react-chartjs-2"
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from "chart.js"
import StatCard from "./stat-card"
import RecentInterviewsTable from "./recent-interviews-table"
import DashboardLayout from "@/components/DashboardLayout"
import api from "../../services/api" // Import the API service

// Register ChartJS components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement)

export default function AdminDashboard() {
  const [statistics, setStatistics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchStatistics()
  }, [])

  const fetchStatistics = async () => {
    try {
      setLoading(true)
      const response = await api.get("/interviews-statistics")
      console.log(response)
      setStatistics(response.data)
      setError("")
    } catch (err) {
      console.error("Error fetching statistics:", err)
      setError("Failed to load dashboard statistics. Please try again later.")
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "long", day: "numeric" }
    return new Date(dateString).toLocaleDateString(undefined, options)
  }

  const formatTime = (timeString) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
  }

  const interviewsByFieldData = {
    labels: statistics?.interviewsByField.map((item) => item.field) || [],
    datasets: [
      {
        label: "Interviews by Field",
        data: statistics?.interviewsByField.map((item) => item.count) || [],
        backgroundColor: [
          "rgba(99, 102, 241, 0.6)",
          "rgba(14, 165, 233, 0.6)",
          "rgba(249, 115, 22, 0.6)",
          "rgba(16, 185, 129, 0.6)",
          "rgba(168, 85, 247, 0.6)",
        ],
        borderColor: [
          "rgba(99, 102, 241, 1)",
          "rgba(14, 165, 233, 1)",
          "rgba(249, 115, 22, 1)",
          "rgba(16, 185, 129, 1)",
          "rgba(168, 85, 247, 1)",
        ],
        borderWidth: 1,
      },
    ],
  }

  const interviewsByLevelData = {
    labels: statistics?.interviewsByLevel.map((item) => item.level) || [],
    datasets: [
      {
        label: "Interviews by Level",
        data: statistics?.interviewsByLevel.map((item) => item.count) || [],
        backgroundColor: ["rgba(99, 102, 241, 0.6)", "rgba(14, 165, 233, 0.6)", "rgba(16, 185, 129, 0.6)"],
        borderColor: ["rgba(99, 102, 241, 1)", "rgba(14, 165, 233, 1)", "rgba(16, 185, 129, 1)"],
        borderWidth: 1,
      },
    ],
  }

  const interviewStatusData = {
    labels: ["Completed", "Scheduled", "Cancelled"],
    datasets: [
      {
        label: "Interview Status",
        data: [
          statistics?.completedInterviews || 0,
          statistics?.scheduledInterviews || 0,
          statistics?.cancelledInterviews || 0,
        ],
        backgroundColor: ["rgba(16, 185, 129, 0.6)", "rgba(14, 165, 233, 0.6)", "rgba(244, 63, 94, 0.6)"],
        borderColor: ["rgba(16, 185, 129, 1)", "rgba(14, 165, 233, 1)", "rgba(244, 63, 94, 1)"],
        borderWidth: 1,
      },
    ],
  }

  const usersByRoleData = {
    labels: statistics?.usersByRole.map((item) => item.role) || [],
    datasets: [
      {
        label: "Users by Role",
        data: statistics?.usersByRole.map((item) => item.count) || [],
        backgroundColor: ["rgba(99, 102, 241, 0.6)", "rgba(249, 115, 22, 0.6)", "rgba(16, 185, 129, 0.6)"],
        borderColor: ["rgba(99, 102, 241, 1)", "rgba(249, 115, 22, 1)", "rgba(16, 185, 129, 1)"],
        borderWidth: 1,
      },
    ],
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case "scheduled":
        return <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">Scheduled</span>
      case "in_progress":
        return <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800">In Progress</span>
      case "completed":
        return <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">Completed</span>
      case "cancelled":
        return <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800">Cancelled</span>
      default:
        return <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">{status}</span>
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button onClick={fetchStatistics}>Retry</Button>
      </div>
    )
  }

  return (
    <DashboardLayout>
      <div className="container mx-auto p-4 lg:p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">Admin Dashboard</h1>
          <p className="text-gray-500">Manage interviews, users, and view statistics</p>
        </div>
        {/* <div className="mt-4 md:mt-0 flex gap-2">
          <Button variant="outline">Export Data</Button>
          <Button>Schedule Interview</Button>
        </div> */}
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid grid-cols-3 mb-8">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <LayoutDashboard className="h-4 w-4" />
            <span>Overview</span>
          </TabsTrigger>
          <TabsTrigger value="recent" className="flex items-center gap-2">
            <ListChecks className="h-4 w-4" />
            <span>Recent Interviews</span>
          </TabsTrigger>
          <TabsTrigger value="actions" className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            <span>Quick Actions</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Total Interviews"
              value={statistics?.totalInterviews || 0}
              icon={<Calendar className="h-5 w-5 text-indigo-600" />}
              description="All time interviews"
              // trend="+12% from last month"
              trendUp={true}
            />
            <StatCard
              title="Completed"
              value={statistics?.completedInterviews || 0}
              icon={<CheckCircle className="h-5 w-5 text-green-600" />}
              description="Completed interviews"
              // trend="+5% from last month"
              trendUp={true}
            />
            <StatCard
              title="Scheduled"
              value={statistics?.scheduledInterviews || 0}
              icon={<Clock className="h-5 w-5 text-blue-600" />}
              description="Upcoming interviews"
              // trend="+8% from last month"
              trendUp={true}
            />
            <StatCard
              title="Total Users"
              value={statistics?.totalUsers || 0}
              icon={<Users className="h-5 w-5 text-purple-600" />}
              description="Registered users"
              // trend="+3% from last month"
              trendUp={true}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium flex items-center gap-2">
                  <BarChart className="h-5 w-5 text-indigo-600" />
                  Interviews by Field
                </CardTitle>
                <CardDescription>Distribution of interviews across different fields</CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="h-80">
                  <Bar
                    data={interviewsByFieldData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          display: false,
                        },
                      },
                    }}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium flex items-center gap-2">
                  <BarChart className="h-5 w-5 text-indigo-600" />
                  Interviews by Level
                </CardTitle>
                <CardDescription>Distribution of interviews by experience level</CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="h-80">
                  <Bar
                    data={interviewsByLevelData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          display: false,
                        },
                      },
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium flex items-center gap-2">
                  <PieChart className="h-5 w-5 text-indigo-600" />
                  Interview Status
                </CardTitle>
                <CardDescription>Current status of all interviews</CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="h-64 flex justify-center">
                  <Pie
                    data={interviewStatusData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                    }}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium flex items-center gap-2">
                  <PieChart className="h-5 w-5 text-indigo-600" />
                  Users by Role
                </CardTitle>
                <CardDescription>Distribution of users by role</CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="h-64 flex justify-center">
                  <Pie
                    data={usersByRoleData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="recent">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-medium flex items-center gap-2">
                <ListChecks className="h-5 w-5 text-indigo-600" />
                Recent Interviews
              </CardTitle>
              <CardDescription>Latest interview sessions</CardDescription>
            </CardHeader>
            <CardContent>
              {statistics?.recentInterviews ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs uppercase bg-gray-50">
                      <tr>
                        <th className="px-4 py-3">ID</th>
                        <th className="px-4 py-3">Title</th>
                        <th className="px-4 py-3">Candidate</th>
                        <th className="px-4 py-3">Interviewer</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Time</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {statistics.recentInterviews.map((interview) => (
                        <tr key={interview.id} className="border-b hover:bg-gray-50">
                          <td className="px-4 py-3">{interview.id}</td>
                          <td className="px-4 py-3 font-medium">{interview.title}</td>
                          <td className="px-4 py-3">{interview.candidate.name}</td>
                          <td className="px-4 py-3">{interview.interviewer.name}</td>
                          <td className="px-4 py-3">{formatDate(interview.date)}</td>
                          <td className="px-4 py-3">
                            {formatTime(interview.start_time)} - {formatTime(interview.end_time)}
                          </td>
                          <td className="px-4 py-3">{getStatusBadge(interview.status)}</td>
                          <td className="px-4 py-3">
                            <Link to={`/interview/${interview.id}`}>
                              <Button size="sm" variant="secondary" className="text-xs">
                                View
                              </Button>
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-center py-8 text-gray-500">No recent interviews found</p>
              )}
            </CardContent>
            <CardFooter className="flex justify-center border-t pt-6">
              <Link to="/admin/interviews">
                <Button variant="outline" className="flex items-center gap-2">
                  View All Interviews
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="actions">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-medium flex items-center gap-2">
                  <Users className="h-5 w-5 text-indigo-600" />
                  User Management
                </CardTitle>
                <CardDescription>Manage system users</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 flex flex-col">
                <Link to="/admin/users">
                  <Button className="w-full flex items-center justify-center gap-2">
                    <Users className="h-4 w-4" />
                    Manage Users
                  </Button>
                </Link>
                <Link to="/admin/users/new">
                  <Button variant="outline" className="w-full flex items-center justify-center hover:bg-gray-600 hover:text-white gap-2">
                    <UserPlus className="h-4 w-4" />
                    Add New User
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-medium flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-indigo-600" />
                  Interview Management
                </CardTitle>
                <CardDescription>Manage interview sessions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 flex flex-col">
                <Link to="/admin/interviews">
                  <Button className="w-full flex items-center justify-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Manage Interviews
                  </Button>
                </Link>
                <Link to="/admin/interviews/new">
                  <Button variant="outline" className="w-full flex items-center justify-center gap-2 hover:bg-gray-600 hover:text-white">
                    <CalendarPlus className="h-4 w-4" />
                    Schedule New Interview
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* <Card>
              <CardHeader>
                <CardTitle className="text-lg font-medium flex items-center gap-2">
                  <ListChecks className="h-5 w-5 text-indigo-600" />
                  Question Management
                </CardTitle>
                <CardDescription>Manage interview questions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Link to="/admin/questions">
                  <Button className="w-full flex items-center justify-center gap-2">
                    <ListChecks className="h-4 w-4" />
                    Manage Questions
                  </Button>
                </Link>
                <Link to="/admin/questions/add">
                  <Button variant="outline" className="w-full flex items-center justify-center gap-2">
                    <PlusIcon className="h-4 w-4" />
                    Add New Question
                  </Button>
                </Link>
              </CardContent>
            </Card> */}

<Card>
              <CardHeader>
                <CardTitle className="text-lg font-medium flex items-center gap-2">
                  <ListChecks className="h-5 w-5 text-indigo-600" />
                  Quiz Management
                </CardTitle>
                <CardDescription>Manage quiz results,questions</CardDescription>
              </CardHeader>
              <CardContent className="">
                <Link to="/admin/quiz">
                  <Button className="w-full flex items-center justify-center gap-2">
                    <ListChecks className="h-4 w-4" />
                    Quiz Dashboard
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
    </DashboardLayout>
  )
}

function PlusIcon(props) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  )
}