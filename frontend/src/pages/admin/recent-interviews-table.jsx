import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eye } from "lucide-react"
import { Link } from "react-router-dom"

export default function RecentInterviewsTable({ interviews }) {
  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "long", day: "numeric" }
    return new Date(dateString).toLocaleDateString(undefined, options)
  }

  const formatTime = (timeString) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case "scheduled":
        return <Badge className="bg-blue-500">Scheduled</Badge>
      case "in_progress":
        return <Badge className="bg-amber-500">In Progress</Badge>
      case "completed":
        return <Badge className="bg-green-500">Completed</Badge>
      case "cancelled":
        return <Badge className="bg-red-500">Cancelled</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b">
            <th className="text-left py-3 px-4 font-medium text-gray-500">ID</th>
            <th className="text-left py-3 px-4 font-medium text-gray-500">Title</th>
            <th className="text-left py-3 px-4 font-medium text-gray-500">Candidate</th>
            <th className="text-left py-3 px-4 font-medium text-gray-500">Interviewer</th>
            <th className="text-left py-3 px-4 font-medium text-gray-500">Date</th>
            <th className="text-left py-3 px-4 font-medium text-gray-500">Time</th>
            <th className="text-left py-3 px-4 font-medium text-gray-500">Status</th>
            <th className="text-left py-3 px-4 font-medium text-gray-500">Actions</th>
          </tr>
        </thead>
        <tbody>
          {interviews.length === 0 ? (
            <tr>
              <td colSpan={8} className="py-6 text-center text-gray-500">
                No interviews found
              </td>
            </tr>
          ) : (
            interviews.map((interview) => (
              <tr key={interview.id} className="border-b hover:bg-gray-50">
                <td className="py-3 px-4">{interview.id}</td>
                <td className="py-3 px-4 font-medium">{interview.title}</td>
                <td className="py-3 px-4">{interview.candidate.name}</td>
                <td className="py-3 px-4">{interview.interviewer.name}</td>
                <td className="py-3 px-4">{formatDate(interview.date)}</td>
                <td className="py-3 px-4">
                  {formatTime(interview.start_time)} - {formatTime(interview.end_time)}
                </td>
                <td className="py-3 px-4">{getStatusBadge(interview.status)}</td>
                <td className="py-3 px-4">
                  <Link href={`/interviews/${interview.id}`}>
                    <Button size="sm" variant="outline" className="flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Button>
                  </Link>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

