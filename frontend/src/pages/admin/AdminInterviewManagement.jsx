"use client"

import { useState, useEffect } from "react"
import {
  Container,
  Table,
  Card,
  Badge,
  Button,
  Pagination,
  Form,
  Row,
  Col,
  Alert,
  Spinner,
  Modal,
} from "react-bootstrap"
import { Link } from "react-router-dom"
import DashboardLayout from "@/components/DashboardLayout"
import api from "@/services/api"
import { Delete, Eye, Pencil, Trash } from "lucide-react";

const AdminInterviewManagement = () => {
  const [interviews, setInterviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [filters, setFilters] = useState({
    status: "",
    field: "",
    level: "",
    search: "",
  })
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [interviewToDelete, setInterviewToDelete] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    fetchInterviews()
  }, [currentPage, filters])

  const fetchInterviews = async () => {
    try {
      setLoading(true)
      const queryParams = new URLSearchParams({
        page: currentPage,
        ...Object.fromEntries(Object.entries(filters).filter(([_, v]) => v !== "")),
      })

      const response = await api.get(`/interviews?${queryParams}`)
      setInterviews(response.data.interviews || [])
      setTotalPages(response.data.last_page || 1)
      setError("")
    } catch (err) {
      console.error("Error fetching interviews:", err)
      setError("Failed to load interviews. Please try again later.")
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (e) => {
    const { name, value } = e.target
    setFilters({ ...filters, [name]: value })
    setCurrentPage(1) // Reset to first page when filters change
  }

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber)
  }

  const handleDeleteClick = (interview) => {
    setInterviewToDelete(interview)
    setShowDeleteModal(true)
  }

  const handleDeleteConfirm = async () => {
    if (!interviewToDelete) return

    try {
      setActionLoading(true)
      await api.delete(`/interviews/${interviewToDelete.id}`)
      setShowDeleteModal(false)
      setInterviewToDelete(null)
      fetchInterviews() // Refresh the list
    } catch (err) {
      console.error("Error deleting interview:", err)
      setError("Failed to delete interview. Please try again later.")
    } finally {
      setActionLoading(false)
    }
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case "scheduled":
        return <Badge bg="primary">Scheduled</Badge>
      case "in_progress":
        return <Badge bg="warning">In Progress</Badge>
      case "completed":
        return <Badge bg="success">Completed</Badge>
      case "cancelled":
        return <Badge bg="danger">Cancelled</Badge>
      default:
        return <Badge bg="secondary">{status}</Badge>
    }
  }

  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "long", day: "numeric" }
    return new Date(dateString).toLocaleDateString(undefined, options)
  }

  const formatTime = (timeString) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
  }

  const renderPagination = () => {
    if (totalPages <= 1) return null

    const items = []
    for (let number = 1; number <= totalPages; number++) {
      items.push(
        <Pagination.Item key={number} active={number === currentPage} onClick={() => handlePageChange(number)}>
          {number}
        </Pagination.Item>,
      )
    }

    return (
      <Pagination className="justify-content-center mt-4">
        <Pagination.Prev onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1} />
        {items}
        <Pagination.Next onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages} />
      </Pagination>
    )
  }

  if (loading && interviews.length === 0) {
    return (
      <DashboardLayout>
        <Container className="py-4">
          <div className="d-flex justify-content-center align-items-center" style={{ height: "60vh" }}>
            <Spinner animation="border" role="status">
              <span className="visually-hidden">Loading...</span>
            </Spinner>
          </div>
        </Container>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <Container className="py-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1>Interview Management</h1>
          <Link to="/admin/interviews/new">
            <Button variant="primary">Schedule New Interview</Button>
          </Link>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <Card className="mb-4">
          <Card.Header>Filter Interviews</Card.Header>
          <Card.Body>
            <Form>
              <Row>
                <Col md={3}>
                  <Form.Group className="mb-3">
                    <Form.Label>Status</Form.Label>
                    <Form.Select name="status" value={filters.status} onChange={handleFilterChange}>
                      <option value="">All Statuses</option>
                      <option value="scheduled">Scheduled</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </Form.Select>
                  </Form.Group>
                </Col>

                <Col md={3}>
                  <Form.Group className="mb-3">
                    <Form.Label>Field</Form.Label>
                    <Form.Select name="field" value={filters.field} onChange={handleFilterChange}>
                      <option value="">All Fields</option>
                      <option value="frontend">Frontend</option>
                      <option value="backend">Backend</option>
                      <option value="fullstack">Full Stack</option>
                      <option value="mobile">Mobile</option>
                      <option value="devops">DevOps</option>
                      <option value="data">Data Science</option>
                    </Form.Select>
                  </Form.Group>
                </Col>

                <Col md={3}>
                  <Form.Group className="mb-3">
                    <Form.Label>Level</Form.Label>
                    <Form.Select name="level" value={filters.level} onChange={handleFilterChange}>
                      <option value="">All Levels</option>
                      <option value="entry">Entry Level</option>
                      <option value="junior">Junior</option>
                      <option value="mid">Mid Level</option>
                      <option value="senior">Senior</option>
                    </Form.Select>
                  </Form.Group>
                </Col>

                <Col md={3}>
                  <Form.Group className="mb-3">
                    <Form.Label>Search</Form.Label>
                    <Form.Control
                      type="text"
                      name="search"
                      value={filters.search}
                      onChange={handleFilterChange}
                      placeholder="Search by title or name..."
                    />
                  </Form.Group>
                </Col>
              </Row>
            </Form>
          </Card.Body>
        </Card>

        <Card>
          <Card.Header>All Interviews</Card.Header>
          <Card.Body>
            {loading && (
              <div className="text-center my-3">
                <Spinner animation="border" role="status" size="sm">
                  <span className="visually-hidden">Loading...</span>
                </Spinner>
                <span className="ms-2">Loading...</span>
              </div>
            )}

            {!loading && interviews.length === 0 && <Alert variant="info">No interviews found.</Alert>}

            {interviews.length > 0 && (
              <Table responsive striped hover>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Title</th>
                    <th>Candidate</th>
                    <th>Interviewer</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Field</th>
                    <th>Level</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {interviews.map((interview) => (
                    <tr key={interview.id}>
                      <td>{interview.id}</td>
                      <td>{interview.title}</td>
                      <td>{interview.candidate.name}</td>
                      <td>{interview.interviewer.name}</td>
                      <td>{formatDate(interview.date)}</td>
                      <td>
                        {formatTime(interview.start_time)} - {formatTime(interview.end_time)}
                      </td>
                      <td>{interview.field}</td>
                      <td>{interview.level}</td>
                      <td>{getStatusBadge(interview.status)}</td>
                      <td className="flex gap-4">
                        <Link to={`/interview/${interview.id}`}>
                        <Eye size={20} /> 
                        </Link>
                        <Link to={`/admin/interviews/${interview.id}/edit`}>
                        <Pencil size={20} /> 
                        </Link>
                        <button
                          onClick={() => handleDeleteClick(interview)}
                          disabled={interview.status === "completed"}
                        >
                         <Trash size={20} /> 
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}

            {renderPagination()}
          </Card.Body>
        </Card>

        {/* Delete Confirmation Modal */}
        <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
          <Modal.Header closeButton>
            <Modal.Title>Confirm Cancellation</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            Are you sure you want to cancel the interview "{interviewToDelete?.title}" scheduled for{" "}
            {interviewToDelete ? formatDate(interviewToDelete.date) : ""} at{" "}
            {interviewToDelete ? formatTime(interviewToDelete.start_time) : ""}?
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
              Close
            </Button>
            <Button variant="danger" onClick={handleDeleteConfirm} disabled={actionLoading}>
              {actionLoading ? "Cancelling..." : "Cancel Interview"}
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </DashboardLayout>
  )
}

export default AdminInterviewManagement

