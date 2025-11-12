"use client"

import { useState, useEffect } from "react"
import { Container, Card, Form, Button, Alert, Row, Col, Spinner } from "react-bootstrap"
import { useParams, useNavigate } from "react-router-dom"
import DashboardLayout from "@/components/DashboardLayout"
import api from "@/services/api"

const AdminInterviewForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditMode = !!id

  const [formData, setFormData] = useState({
    title: "",
    field: "frontend",
    level: "junior",
    date: "",
    start_time: "",
    end_time: "",
    notes: "",
    candidate_id: "",
    interviewer_id: "",
    availability_id: "",
  })

  const [candidates, setCandidates] = useState([])
  const [interviewers, setInterviewers] = useState([])
  const [availabilities, setAvailabilities] = useState([])
  const [loading, setLoading] = useState(isEditMode)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [useAvailability, setUseAvailability] = useState(!isEditMode)

  useEffect(() => {
    fetchUsers()
    if (isEditMode) {
      fetchInterview()
    } else {
      fetchAvailabilities()
    }
  }, [id])

  const fetchUsers = async () => {
    try {
      // Fetch candidates
      const candidatesResponse = await api.get("/admin/users?role=candidate")
      setCandidates(candidatesResponse.data.users || [])

      // Fetch interviewers
      const interviewersResponse = await api.get("/admin/users?role=interviewer")
      setInterviewers(interviewersResponse.data.users || [])
    } catch (err) {
      console.error("Error fetching users:", err)
      setError("Failed to load users. Please try again later.")
    }
  }

  const fetchAvailabilities = async () => {
    try {
      const response = await api.get("/availabilities?is_booked=0")
      setAvailabilities(response.data.availabilities || [])
    } catch (err) {
      console.error("Error fetching availabilities:", err)
      setError("Failed to load available time slots. Please try again later.")
    }
  }

  const fetchInterview = async () => {
    try {
      setLoading(true)
      const response = await api.get(`/interviews/${id}`)
      const interviewData = response.data.interview

      setFormData({
        title: interviewData.title || "",
        field: interviewData.field || "frontend",
        level: interviewData.level || "junior",
        date: interviewData.date.split('T')[0] || "",
        start_time: interviewData.start_time || "",
        end_time: interviewData.end_time || "",
        notes: interviewData.notes || "",
        candidate_id: interviewData.candidate_id || "",
        interviewer_id: interviewData.interviewer_id || "",
        availability_id: "",
      })

      setUseAvailability(false)
      setError("")
    } catch (err) {
      console.error("Error fetching interview:", err)
      setError("Failed to load interview data. Please try again later.")
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })

    // If selecting an availability, update other fields
    if (name === "availability_id" && value) {
      const selectedAvailability = availabilities.find((a) => a.id.toString() === value)
      if (selectedAvailability) {
        setFormData((prev) => ({
          ...prev,
          availability_id: value,
          interviewer_id: selectedAvailability.interviewer_id,
          date: selectedAvailability.date,
          start_time: selectedAvailability.start_time,
          end_time: selectedAvailability.end_time,
        }))
      }
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError("")
    setSuccess("")

    try {
      const dataToSubmit = { ...formData }

      // Remove availability_id if not using it
      if (!useAvailability) {
        delete dataToSubmit.availability_id
      }

      if (isEditMode) {
        await api.put(`/interviews/${id}`, dataToSubmit)
        setSuccess("Interview updated successfully!")
      } else {
        if (!dataToSubmit.availability_id && useAvailability) {
          throw new Error("Please select an available time slot.")
        }

        await api.post("/interviews", dataToSubmit)
        setSuccess("Interview scheduled successfully!")

        // Reset form after successful creation
        setFormData({
          title: "",
          field: "frontend",
          level: "junior",
          date: "",
          start_time: "",
          end_time: "",
          notes: "",
          candidate_id: "",
          interviewer_id: "",
          availability_id: "",
        })
      }
    } catch (err) {
      console.error("Error saving interview:", err)
      if (err.response && err.response.data && err.response.data.errors) {
        const errorMessages = Object.values(err.response.data.errors).flat()
        setError(errorMessages.join(" "))
      } else if (err.message) {
        setError(err.message)
      } else {
        setError("Failed to save interview. Please try again later.")
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleAvailability = () => {
    setUseAvailability(!useAvailability)
    if (!useAvailability) {
      fetchAvailabilities()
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
        <h1 className="mb-4">{isEditMode ? "Edit Interview" : "Schedule New Interview"}</h1>

        {error && <Alert variant="danger">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}

        <Card>
          <Card.Body>
            <Form onSubmit={handleSubmit}>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Title</Form.Label>
                    <Form.Control
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      required
                      placeholder="e.g., Frontend Developer Interview"
                    />
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Candidate</Form.Label>
                    <Form.Select name="candidate_id" value={formData.candidate_id} onChange={handleChange} required>
                      <option value="">Select Candidate</option>
                      {candidates.map((candidate) => (
                        <option key={candidate.id} value={candidate.id}>
                          {candidate.name} ({candidate.email})
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Field</Form.Label>
                    <Form.Select name="field" value={formData.field} onChange={handleChange} required>
                      <option value="frontend">Frontend</option>
                      <option value="backend">Backend</option>
                      <option value="fullstack">Full Stack</option>
                      <option value="mobile">Mobile</option>
                      <option value="devops">DevOps</option>
                      <option value="data">Data Science</option>
                    </Form.Select>
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Level</Form.Label>
                    <Form.Select name="level" value={formData.level} onChange={handleChange} required>
                      <option value="entry">Entry Level</option>
                      <option value="junior">Junior</option>
                      <option value="mid">Mid Level</option>
                      <option value="senior">Senior</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              {!isEditMode && (
                <Form.Group className="mb-3">
                  <Form.Check
                    type="checkbox"
                    id="use-availability"
                    label="Use available time slots"
                    checked={useAvailability}
                    onChange={handleToggleAvailability}
                  />
                </Form.Group>
              )}

              {useAvailability ? (
                <Form.Group className="mb-3">
                  <Form.Label>Available Time Slots</Form.Label>
                  <Form.Select name="availability_id" value={formData.availability_id} onChange={handleChange} required>
                    <option value="">Select Time Slot</option>
                    {availabilities.map((availability) => (
                      <option key={availability.id} value={availability.id}>
                        {new Date(availability.date).toLocaleDateString()} |{" "}
                        {new Date(`2000-01-01T${availability.start_time}`).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        -{" "}
                        {new Date(`2000-01-01T${availability.end_time}`).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        | Interviewer: {availability.interviewer?.name || "Unknown"}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              ) : (
                <>
                  <Row>
                    <Col md={4}>
                      <Form.Group className="mb-3">
                        <Form.Label>Date</Form.Label>
                        <Form.Control
                          type="date"
                          name="date"
                          value={formData.date}
                          onChange={handleChange}
                          required={!useAvailability}
                        />
                      </Form.Group>
                    </Col>

                    <Col md={4}>
                      <Form.Group className="mb-3">
                        <Form.Label>Start Time</Form.Label>
                        <Form.Control
                          type="time"
                          name="start_time"
                          value={formData.start_time}
                          onChange={handleChange}
                          required={!useAvailability}
                        />
                      </Form.Group>
                    </Col>

                    <Col md={4}>
                      <Form.Group className="mb-3">
                        <Form.Label>End Time</Form.Label>
                        <Form.Control
                          type="time"
                          name="end_time"
                          value={formData.end_time}
                          onChange={handleChange}
                          required={!useAvailability}
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Form.Group className="mb-3">
                    <Form.Label>Interviewer</Form.Label>
                    <Form.Select
                      name="interviewer_id"
                      value={formData.interviewer_id}
                      onChange={handleChange}
                      required={!useAvailability}
                    >
                      <option value="">Select Interviewer</option>
                      {interviewers.map((interviewer) => (
                        <option key={interviewer.id} value={interviewer.id}>
                          {interviewer.name} ({interviewer.email})
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </>
              )}

              <Form.Group className="mb-3">
                <Form.Label>Notes</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Additional notes or instructions for the interview"
                />
              </Form.Group>

              <div className="d-flex justify-content-between mt-4">
                <Button variant="secondary" onClick={() => navigate("/admin/interviews")}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit" disabled={submitting}>
                  {submitting ? "Saving..." : isEditMode ? "Update Interview" : "Schedule Interview"}
                </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      </Container>
    </DashboardLayout>
  )
}

export default AdminInterviewForm

