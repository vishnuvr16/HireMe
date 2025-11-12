"use client"

import { useState, useEffect } from "react"
import { Container, Card, Form, Button, Alert, Row, Col, Spinner } from "react-bootstrap"
import { useParams, useNavigate } from "react-router-dom"
import DashboardLayout from "@/components/DashboardLayout"
import api from "@/services/api"

const AdminUserForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditMode = !!id

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
    role: "candidate",
    bio: "",
    skills: "",
    experience: "",
    education: "",
    phone: "",
  })

  const [loading, setLoading] = useState(isEditMode)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  useEffect(() => {
    if (isEditMode) {
      fetchUser()
    }
  }, [id])

  const fetchUser = async () => {
    try {
      setLoading(true)
      const response = await api.get(`/admin/users/${id}`)
      const userData = response.data.user

      setFormData({
        name: userData.name || "",
        email: userData.email || "",
        password: "",
        password_confirmation: "",
        role: userData.role || "candidate",
        bio: userData.bio || "",
        skills: userData.skills || "",
        experience: userData.experience || "",
        education: userData.education || "",
        phone: userData.phone || "",
      })

      setError("")
    } catch (err) {
      console.error("Error fetching user:", err)
      setError("Failed to load user data. Please try again later.")
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError("")
    setSuccess("")

    try {
      // Only include password fields if they are filled
      const dataToSubmit = { ...formData }
      if (!dataToSubmit.password) {
        delete dataToSubmit.password
        delete dataToSubmit.password_confirmation
      }

      if (isEditMode) {
        await api.put(`/admin/users/${id}`, dataToSubmit)
        setSuccess("User updated successfully!")
      } else {
        await api.post("/admin/users", dataToSubmit)
        setSuccess("User created successfully!")

        // Reset form after successful creation
        setFormData({
          name: "",
          email: "",
          password: "",
          password_confirmation: "",
          role: "candidate",
          bio: "",
          skills: "",
          experience: "",
          education: "",
          phone: "",
        })
      }
    } catch (err) {
      console.error("Error saving user:", err)
      if (err.response && err.response.data && err.response.data.errors) {
        const errorMessages = Object.values(err.response.data.errors).flat()
        setError(errorMessages.join(" "))
      } else {
        setError("Failed to save user. Please try again later.")
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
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
        <h1 className="mb-4">{isEditMode ? "Edit User" : "Add New User"}</h1>

        {error && <Alert variant="danger">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}

        <Card>
          <Card.Body>
            <Form onSubmit={handleSubmit}>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Name</Form.Label>
                    <Form.Control type="text" name="name" value={formData.name} onChange={handleChange} required />
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Email</Form.Label>
                    <Form.Control type="email" name="email" value={formData.email} onChange={handleChange} required />
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>{isEditMode ? "New Password" : "Password"}</Form.Label>
                    <Form.Control
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      required={!isEditMode}
                    />
                    {isEditMode && (
                      <Form.Text className="text-muted">Leave blank to keep the current password.</Form.Text>
                    )}
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Confirm Password</Form.Label>
                    <Form.Control
                      type="password"
                      name="password_confirmation"
                      value={formData.password_confirmation}
                      onChange={handleChange}
                      required={!isEditMode}
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Role</Form.Label>
                    <Form.Select name="role" value={formData.role} onChange={handleChange} required>
                      <option value="candidate">Candidate</option>
                      <option value="interviewer">Interviewer</option>
                      <option value="admin">Admin</option>
                    </Form.Select>
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Phone</Form.Label>
                    <Form.Control type="text" name="phone" value={formData.phone} onChange={handleChange} />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Bio</Form.Label>
                <Form.Control as="textarea" rows={3} name="bio" value={formData.bio} onChange={handleChange} />
              </Form.Group>

              {(formData.role === "candidate" || formData.role === "") && (
                <>
                  <Form.Group className="mb-3">
                    <Form.Label>Skills</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      name="skills"
                      value={formData.skills}
                      onChange={handleChange}
                      placeholder="List technical skills (e.g., JavaScript, React, Node.js)"
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Experience</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      name="experience"
                      value={formData.experience}
                      onChange={handleChange}
                      placeholder="Summarize work experience"
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Education</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      name="education"
                      value={formData.education}
                      onChange={handleChange}
                      placeholder="List educational background"
                    />
                  </Form.Group>
                </>
              )}

              <div className="d-flex justify-content-between mt-4">
                <Button variant="secondary" onClick={() => navigate("/admin/users")}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit" disabled={submitting}>
                  {submitting ? "Saving..." : isEditMode ? "Update User" : "Create User"}
                </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      </Container>
    </DashboardLayout>
  )
}

export default AdminUserForm

