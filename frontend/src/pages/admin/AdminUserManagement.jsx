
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


const AdminUserManagement = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [filters, setFilters] = useState({
    role: "",
    search: "",
  })
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [userToDelete, setUserToDelete] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    fetchUsers()
  }, [currentPage, filters])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const queryParams = new URLSearchParams({
        page: currentPage,
        ...Object.fromEntries(Object.entries(filters).filter(([_, v]) => v !== "")),
      })
      console.log(queryParams.toString())
      const response = await api.get(`/admin/users?${queryParams}`)
      setUsers(response.data.users || [])
      setTotalPages(response.data.last_page || 1)
      setError("")
    } catch (err) {
      console.error("Error fetching users:", err)
      setError("Failed to load users. Please try again later.")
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

  const handleDeleteClick = (user) => {
    setUserToDelete(user)
    setShowDeleteModal(true)
  }

  const handleDeleteConfirm = async () => {
    if (!userToDelete) return

    try {
      setActionLoading(true)
      await api.delete(`/users/${userToDelete.id}`)
      setShowDeleteModal(false)
      setUserToDelete(null)
      fetchUsers() // Refresh the list
    } catch (err) {
      console.error("Error deleting user:", err)
      setError("Failed to delete user. Please try again later.")
    } finally {
      setActionLoading(false)
    }
  }

  const getRoleBadge = (role) => {
    switch (role) {
      case "admin":
        return <Badge bg="danger">Admin</Badge>
      case "interviewer":
        return <Badge bg="primary">Interviewer</Badge>
      case "candidate":
        return <Badge bg="success">Candidate</Badge>
      default:
        return <Badge bg="secondary">{role}</Badge>
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return "N/A"
    const options = { year: "numeric", month: "long", day: "numeric" }
    return new Date(dateString).toLocaleDateString(undefined, options)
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

  if (loading && users.length === 0) {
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
          <h1>User Management</h1>
          <Link to="/admin/users/new">
            <Button variant="primary">Add New User</Button>
          </Link>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <Card className="mb-4">
          <Card.Header>Filter Users</Card.Header>
          <Card.Body>
            <Form>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Role</Form.Label>
                    <Form.Select name="role" value={filters.role} onChange={handleFilterChange}>
                      <option value="">All Roles</option>
                      <option value="admin">Admin</option>
                      <option value="interviewer">Interviewer</option>
                      <option value="candidate">Candidate</option>
                    </Form.Select>
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Search</Form.Label>
                    <Form.Control
                      type="text"
                      name="search"
                      value={filters.search}
                      onChange={handleFilterChange}
                      placeholder="Search by name or email..."
                    />
                  </Form.Group>
                </Col>
              </Row>
            </Form>
          </Card.Body>
        </Card>

        <Card>
          <Card.Header>All Users</Card.Header>
          <Card.Body>
            {loading && (
              <div className="text-center my-3">
                <Spinner animation="border" role="status" size="sm">
                  <span className="visually-hidden">Loading...</span>
                </Spinner>
                <span className="ms-2">Loading...</span>
              </div>
            )}

            {!loading && users.length === 0 && <Alert variant="info">No users found.</Alert>}

            {users.length > 0 && (
              <Table responsive striped hover>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Created At</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td>{user.id}</td>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>{getRoleBadge(user.role)}</td>
                      <td>{formatDate(user.created_at)}</td>
                      <td className="flex gap-4">
                        {/* <Link to={`/admin/users/${user.id}`}>
                        <Eye size={20} /> 
                        </Link> */}
                        <Link to={`/admin/users/${user.id}/edit`}>
                        <Pencil size={20} /> 
                        </Link>
                        <button onClick={() => handleDeleteClick(user)}>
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
            <Modal.Title>Confirm Deletion</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            Are you sure you want to delete the user "{userToDelete?.name}" with email "{userToDelete?.email}"? This
            action cannot be undone.
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
              Close
            </Button>
            <Button variant="danger" onClick={handleDeleteConfirm} disabled={actionLoading}>
              {actionLoading ? "Deleting..." : "Delete User"}
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </DashboardLayout>
  )
}

export default AdminUserManagement

