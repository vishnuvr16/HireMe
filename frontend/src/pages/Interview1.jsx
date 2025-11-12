import { useState, useEffect, useRef, useContext } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { AuthContext } from "../contexts/AuthContext"
import LanguageSelector from "../components/LanguageSelector"
import { CODE_SNIPPETS } from "../components/constants"
import api from "../services/api"
import { X, MessageSquare, Code, FileText, Calendar, Clock, User, Briefcase } from "lucide-react"
import io from "socket.io-client" // Import socket.io-client
import Editor from "@monaco-editor/react"
import { Button } from "@/components/ui/button"
import Output from "@/components/Output"

const Interview = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useContext(AuthContext)
  const [isMicOn, setIsMicOn] = useState(true)
  const [isVideoOn, setIsVideoOn] = useState(true)
  const [message, setMessage] = useState("")
  const [messages, setMessages] = useState([])
  const [code, setCode] = useState("")
  const [codeLanguage, setCodeLanguage] = useState("javascript")
  const [interview, setInterview] = useState(null)
  const [feedback,setFeedback] = useState(null);
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [canJoin, setCanJoin] = useState(false)
  const [questions, setQuestions] = useState([])
  const [currentQuestion, setCurrentQuestion] = useState(null)
  const [showQuestionModal, setShowQuestionModal] = useState(false)
  const [feedbackText, setFeedbackText] = useState("")
  const [feedbackScore, setFeedbackScore] = useState(5)
  const [submittingFeedback, setSubmittingFeedback] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [editorValue, setEditorValue] = useState("")
  const [interviewStatus, setInterviewStatus] = useState("upcoming") // upcoming, active, completed
  const [currentTime, setCurrentTime] = useState(new Date())
  const [isTyping, setIsTyping] = useState(false)
  const [isResizing, setIsResizing] = useState(false)
  const [editorHeight, setEditorHeight] = useState("70%")

  const messagesEndRef = useRef(null)
  const localVideoRef = useRef(null)
  const remoteVideoRef = useRef(null)
  const editorRef = useRef(null)
  const timerRef = useRef(null)
  const socketRef = useRef(null)
  const codeChangeTimeoutRef = useRef(null)
  const containerRef = useRef(null)

  // Update current time every minute
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setCurrentTime(new Date())
    }, 60000)

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [])

  // Prevent navigation away from interview
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      e.preventDefault()
      e.returnValue = "Are you sure you want to leave the interview? This action cannot be undone."
      return e.returnValue
    }

    window.addEventListener("beforeunload", handleBeforeUnload)

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload)
    }
  }, [])

  // Fetch interview data and determine status
  useEffect(() => {
    const fetchInterview = async () => {
      try {
        const response = await api.get(`/interviews/${id}`)
        const interviewData = response.data.interview
        console.log("interviewData",interviewData)
        setInterview(interviewData)

        // Update interview status based on time
        updateInterviewStatus(interviewData)

        if (interviewData.code) {
          setCode(interviewData.code)
          setCodeLanguage(interviewData.code_language || "javascript")
          setEditorValue(interviewData.code)
        } else {
          setEditorValue(CODE_SNIPPETS[codeLanguage])
        }

        if (interviewData.current_question_id && interviewData.current_question) {
          setCurrentQuestion(interviewData.current_question)
        }

        // Also fetch messages if available
        if (interviewData.messages) {
          console.log(interviewData.messages);
          const formattedMessages = interviewData.messages.map((msg) => ({
            sender: msg.sender_id === user.id ? "You" : "Other",
            text: msg.message,
            time: new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          }))
          setMessages(formattedMessages)
        }

        setLoading(false)
      } catch (error) {
        console.error("Error fetching interview:", error)
        setError("Failed to load interview data")
        setLoading(false)
      }
    }

    fetchInterview()
  }, [id, user.id, currentTime])

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        const response = await api.get(`/feedback/interview/${id}`)
        const feedbackData = response.data.feedback
        console.log("feedback",feedbackData.feedback)
        setFeedback(feedbackData)

        setLoading(false)
      } catch (error) {
        console.error("Error fetching feedback:", error)
        setError("Failed to load feedback data")
        setLoading(false)
      }
    }

    fetchFeedback()
  }, [id, currentTime])

  const updateInterviewStatus = (interviewData) => {
    if (!interviewData) return

    // If interview is already marked as completed in the database
    if (interviewData.status === "completed") {
      setInterviewStatus("completed")
      setCanJoin(false)
      return
    }

    const now = new Date()
    const interviewDate = new Date(interviewData.date)
    const [startHours, startMinutes] = interviewData.start_time.split(":").map(Number)
    const [endHours, endMinutes] = interviewData.end_time.split(":").map(Number)

    // Set interview start and end times
    const startTime = new Date(interviewDate)
    startTime.setHours(startHours, startMinutes, 0, 0)

    const endTime = new Date(interviewDate)
    endTime.setHours(endHours, endMinutes, 0, 0)

    // Calculate time differences in minutes
    const minutesToStart = (startTime - now) / (1000 * 60)
    const minutesSinceEnd = (now - endTime) / (1000 * 60)

    if (minutesSinceEnd > 0) {
      // Interview has ended
      setInterviewStatus("completed")
      setCanJoin(false)
    } else if (minutesToStart <= 5 ) {
      // Interview is active (5 min before to 60 min after start time)
      setInterviewStatus("active")
      setCanJoin(true)
    } else {
      // Interview is upcoming
      setInterviewStatus("upcoming")
      setCanJoin(false)
    }
  }

  // Initialize interview session when active
  useEffect(() => {
    if (canJoin && interviewStatus === "active") {
      initializeInterviewSession()
    }

    return () => {
      // Cleanup resources
      if (socketRef.current) {
        socketRef.current.disconnect()
      }

      if (codeChangeTimeoutRef.current) {
        clearTimeout(codeChangeTimeoutRef.current)
      }
    }
  }, [canJoin, interviewStatus, id, user?.id])

  const initializeInterviewSession = async () => {
    try {
      // Initialize socket connection
      socketRef.current = io("http://localhost:5000", {
        query: {
          interviewId: id,
          userId: user.id,
          role: user.role === "interviewer" ? "interviewer" : "candidate",
        },
      })

      // Listen for code updates from other users
      socketRef.current.on("code_update", (data) => {
        if (data.userId !== user.id) {
          setCode(data.code)
          setCodeLanguage(data.language)
          setIsTyping(true)

          // Clear the typing indicator after 1 second
          setTimeout(() => {
            setIsTyping(false)
          }, 1000)
        }
      })

      // Setup WebRTC
      setupWebRTC()

      // Fetch coding questions if user is interviewer
      if (user.role === "interviewer" || user.role === "admin") {
        const response = await api.get("/coding-questions")
        setQuestions(response.data.questions)
      }
    } catch (error) {
      console.error("Error initializing interview session:", error)
    }
  }

  // Setup WebRTC
  const setupWebRTC = async () => {
    try {
      // Join the room with the interview ID
      const localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = localStream
      }

      // Simulate remote stream for demo purposes
      // In a real app, this would come from WebRTC connection
      setTimeout(() => {
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = localStream.clone()
        }
      }, 2000)
    } catch (error) {
      console.error("Error setting up media devices:", error)
    }
  }

  useEffect(() => {
    // Scroll to bottom of messages
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const toggleMic = () => {
    setIsMicOn(!isMicOn)
    if (localVideoRef.current && localVideoRef.current.srcObject) {
      localVideoRef.current.srcObject.getAudioTracks().forEach((track) => {
        track.enabled = !isMicOn
      })
    }
  }

  const toggleVideo = () => {
    setIsVideoOn(!isVideoOn)
    if (localVideoRef.current && localVideoRef.current.srcObject) {
      localVideoRef.current.srcObject.getVideoTracks().forEach((track) => {
        track.enabled = !isVideoOn
      })
    }
  }

  const sendMessage = async (e) => {
    e.preventDefault()
    if (!message.trim()) return

    const newMessage = {
      sender: "You",
      text: message,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }

    setMessages([...messages, newMessage])
    setMessage("")

    try {
      // Send message to the backend
      await api.post("/messages", {
        interview_id: id,
        message: message.trim(),
      })
    } catch (error) {
      console.error("Error sending message:", error)
    }
  }

  const handleCodeChange = (newCode) => {
    setCode(newCode)

    // Debounce code updates to avoid too many socket emissions
    if (codeChangeTimeoutRef.current) {
      clearTimeout(codeChangeTimeoutRef.current)
    }

    codeChangeTimeoutRef.current = setTimeout(() => {
      // Emit code change to other users
      if (socketRef.current) {
        socketRef.current.emit("code_update", {
          interviewId: id,
          userId: user.id,
          code: newCode,
          language: codeLanguage,
        })
      }

      // Also save to the server periodically
      api
        .post(`/interviews/${id}/code`, {
          code: newCode,
          language: codeLanguage,
        })
        .catch((error) => {
          console.error("Error saving code:", error)
        })
    }, 500) // Debounce for 500ms
  }

  const handleLanguageChange = (newLanguage) => {
    console.log("Language changed to:", newLanguage)
    setCodeLanguage(newLanguage)

    // Only set the editor value to the snippet if it's empty or matches a previous snippet
    if (!editorValue || Object.values(CODE_SNIPPETS).some((snippet) => editorValue === snippet)) {
      setEditorValue(CODE_SNIPPETS[newLanguage] || "")
    }

    // Emit language change to other users
    if (socketRef.current) {
      socketRef.current.emit("code_update", {
        interviewId: id,
        userId: user.id,
        code: editorValue,
        language: newLanguage,
      })
    }
  }

  const setQuestion = async (questionId) => {
    try {
      const response = await api.post(`/interviews/${id}/question`, {
        question_id: questionId,
      })

      setCurrentQuestion(response.data.interview.current_question)
      setShowQuestionModal(false)
    } catch (error) {
      console.error("Error setting question:", error)
    }
  }

  const submitFeedback = async () => {
    if (!feedbackText.trim()) return

    setSubmittingFeedback(true)

    try {
      await api.post("/feedback", {
        interview_id: id,
        score: feedbackScore,
        remarks: feedbackText,
        technical_skills: feedbackScore,
        communication_skills: feedbackScore,
        problem_solving: feedbackScore,
        culture_fit: feedbackScore,
        recommendation: feedbackScore >= 7 ? "hire" : feedbackScore >= 4 ? "consider" : "reject",
      })

      // Update interview status
      // await api.put(`/interviews/${id}`, {
      //   status: "completed",
      // })

      alert("Feedback submitted successfully!")
      navigate("/dashboard")
    } catch (error) {
      console.error("Error submitting feedback:", error)
      alert("Failed to submit feedback. Please try again.")
    } finally {
      setSubmittingFeedback(false)
    }
  }

  const endInterview = async () => {
    if (window.confirm("Are you sure you want to end this interview?")) {
      try {
        await api.put(`/interviews/${id}`, {
          status: "completed",
        })
        alert("Interview ended successfully!")
        navigate("/dashboard")
      } catch (error) {
        console.error("Error ending interview:", error)
        alert("Failed to end interview. Please try again.")
      }
    }
  }

  const handleResizeStart = (e) => {
    setIsResizing(true)
  }

  const handleResize = (e) => {
    if (!isResizing || !containerRef.current) return

    const containerRect = containerRef.current.getBoundingClientRect()
    const containerHeight = containerRect.height
    const offsetY = e.clientY - containerRect.top

    // Calculate percentage of container height
    let percentage = (offsetY / containerHeight) * 100

    // Limit the minimum and maximum sizes
    percentage = Math.max(20, Math.min(80, percentage))

    setEditorHeight(`${percentage}%`)
  }

  const handleResizeStop = () => {
    setIsResizing(false)
  }

  useEffect(() => {
    if (isResizing) {
      document.addEventListener("mousemove", handleResize)
      document.addEventListener("mouseup", handleResizeStop)
    }

    return () => {
      document.removeEventListener("mousemove", handleResize)
      document.removeEventListener("mouseup", handleResizeStop)
    }
  }, [isResizing])

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-slate-950">
        <svg
          className="animate-spin h-10 w-10 text-indigo-600"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center h-screen bg-slate-950 text-white">
        <div className="text-red-500 mb-4">{error}</div>
        <button
          onClick={() => navigate("/dashboard")}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
        >
          Back to Dashboard
        </button>
      </div>
    )
  }

  // Render interview details for upcoming or completed interviews
  if (interviewStatus !== "active" || !canJoin) {
    // Get the other participant's info
    const isCandidate = user?.role === "candidate"
    const otherPerson = isCandidate ? interview.interviewer : interview.candidate

    return (
      <div className="h-screen w-screen overflow-hidden bg-slate-950 text-white flex flex-col">
        {/* Header */}
        <div className="h-14 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4">
          <div className="flex items-center">
            <div className="text-xl font-bold text-white mr-4">PROYUJ</div>
            <div className="text-sm text-slate-400">
              {interview?.title} • {new Date(interview?.date).toLocaleDateString()} • {interview?.start_time} -{" "}
              {interview?.end_time}
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="px-3 py-1 rounded-full bg-green-100 text-green-800 text-xs font-medium">
              {interviewStatus === "upcoming" ? "Upcoming" : "Completed"}
            </div>
            <button
              onClick={() => navigate("/dashboard")}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-sm font-medium"
            >
              Back to Dashboard
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-auto p-6">
          <div className="max-w-4xl mx-auto">
            <div className="bg-slate-900 rounded-lg shadow-lg overflow-hidden mb-6">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h1 className="text-2xl font-bold text-white">{interview.title}</h1>
                  <div>
                    {interviewStatus === "upcoming" && (
                      <span className="px-3 py-1 text-sm rounded-full bg-yellow-100 text-yellow-800">Upcoming</span>
                    )}
                    {interviewStatus === "completed" && (
                      <span className="px-3 py-1 text-sm rounded-full bg-green-100 text-green-800">Completed</span>
                    )}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h2 className="text-lg font-medium text-white mb-4">Interview Details</h2>
                    <div className="space-y-4">
                      <div className="flex items-start">
                        <Calendar className="h-5 w-5 text-slate-400 mt-0.5 mr-3" />
                        <div>
                          <p className="text-sm font-medium text-slate-300">Date</p>
                          <p className="text-sm text-slate-400">
                            {new Date(interview.date).toLocaleDateString("en-US", {
                              weekday: "long",
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start">
                        <Clock className="h-5 w-5 text-slate-400 mt-0.5 mr-3" />
                        <div>
                          <p className="text-sm font-medium text-slate-300">Time</p>
                          <p className="text-sm text-slate-400">
                            {interview.start_time} - {interview.end_time}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start">
                        <User className="h-5 w-5 text-slate-400 mt-0.5 mr-3" />
                        <div>
                          <p className="text-sm font-medium text-slate-300">
                            {isCandidate ? "Interviewer" : "Candidate"}
                          </p>
                          <p className="text-sm text-slate-400">{otherPerson?.name || "Not assigned"}</p>
                        </div>
                      </div>

                      {interview.position && (
                        <div className="flex items-start">
                          <Briefcase className="h-5 w-5 text-slate-400 mt-0.5 mr-3" />
                          <div>
                            <p className="text-sm font-medium text-slate-300">Position</p>
                            <p className="text-sm text-slate-400">{interview.position}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    {interviewStatus === "upcoming" && (
                      <div className="bg-slate-800 rounded-lg p-6">
                        <h2 className="text-lg font-medium text-blue-400 mb-2">Interview Information</h2>
                        <p className="text-sm text-slate-300 mb-4">
                          This interview is scheduled for {new Date(interview.date).toLocaleDateString()} at{" "}
                          {interview.start_time}.
                        </p>
                        <p className="text-sm text-slate-300 mb-4">
                          The interview will be accessible 5 minutes before the scheduled start time.
                        </p>
                        <div className="mt-4">
                          <button
                            disabled
                            className="px-4 py-2 bg-slate-700 text-slate-500 rounded-md cursor-not-allowed"
                          >
                            Join Interview
                          </button>
                        </div>
                      </div>
                    )}

                    {interviewStatus === "completed" && (
                      <div className="bg-slate-800 rounded-lg p-6">
                        <h2 className="text-lg font-medium text-green-400 mb-2">Interview Completed</h2>
                        <p className="text-sm text-slate-300 mb-4">
                          This interview was completed on {new Date(interview.date).toLocaleDateString()}.
                        </p>

                        {feedback && (
                          <div className="mt-4">
                            <h3 className="text-md font-medium text-slate-200 mb-2">Feedback</h3>
                            <div className="flex items-center mb-2">
                              <p className="text-sm text-slate-300 mr-2">Rating:</p>
                              <div className="flex">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <svg
                                    key={star}
                                    xmlns="http://www.w3.org/2000/svg"
                                    className={`h-5 w-5 ${
                                      star <= feedback.score/2 ? "text-yellow-400" : "text-slate-600"
                                    }`}
                                    viewBox="0 0 20 20"
                                    fill="currentColor"
                                  >
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                  </svg>
                                ))}
                              </div>
                            </div>
                            {feedback.remarks && (
                              <div>
                                <p className="text-sm text-slate-300 mb-1">Comments:</p>
                                <p className="text-sm text-slate-400 bg-slate-700 p-3 rounded">
                                  {feedback.remarks}
                                </p>
                              </div>
                            )}
                          </div>
                        )}

                        {!interview.feedback && (user.role === "interviewer" || user.role === "admin") && (
                          <div className="mt-4">
                            <button
                              onClick={() => document.getElementById("feedback-form").classList.toggle("hidden")}
                              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                            >
                              Provide Feedback
                            </button>

                            <div
                              id="feedback-form"
                              className="hidden mt-4 p-4 bg-slate-700 rounded-lg border border-slate-600"
                            >
                              <h3 className="text-lg font-medium text-white mb-3">Interview Feedback</h3>

                              <div className="space-y-3">
                                <div>
                                  <label className="block text-sm text-slate-300 mb-1">Score (1-10)</label>
                                  <input
                                    type="number"
                                    min="1"
                                    max="10"
                                    value={feedbackScore}
                                    onChange={(e) => setFeedbackScore(Number.parseInt(e.target.value))}
                                    className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white"
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm text-slate-300 mb-1">Feedback</label>
                                  <textarea
                                    value={feedbackText}
                                    onChange={(e) => setFeedbackText(e.target.value)}
                                    className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white"
                                    rows="4"
                                  ></textarea>
                                </div>
                                <button
                                  onClick={submitFeedback}
                                  disabled={submittingFeedback || !feedbackText.trim()}
                                  className={`w-full px-4 py-2 rounded-md ${
                                    submittingFeedback || !feedbackText.trim()
                                      ? "bg-slate-600 text-slate-400 cursor-not-allowed"
                                      : "bg-green-600 text-white hover:bg-green-700"
                                  }`}
                                >
                                  {submittingFeedback ? "Submitting..." : "Submit Feedback"}
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {currentQuestion && (
                  <div className="mt-6 p-4 bg-slate-800 rounded-lg border border-slate-700">
                    <h2 className="text-lg font-medium text-white mb-2">Coding Question</h2>
                    <p className="font-medium text-slate-200">{currentQuestion.title}</p>
                    <p className="mt-2 text-slate-300">{currentQuestion.description}</p>
                  </div>
                )}

                {interview.code && (
                  <div className="mt-6">
                    <h2 className="text-lg font-medium text-white mb-2">Submitted Code</h2>
                    <div className="bg-slate-800 rounded-lg p-4 overflow-auto">
                      <pre className="text-slate-200 font-mono text-sm whitespace-pre-wrap">{interview.code}</pre>
                    </div>
                    <p className="mt-2 text-sm text-slate-400">Language: { interview.code_language || codeLanguage}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Active interview view (full screen mode)
  return (
    <div className="h-screen w-screen overflow-hidden bg-slate-950 text-white flex flex-col">
      {/* Header */}
      <div className="h-14 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4">
        <div className="flex items-center">
          <div className="text-xl font-bold text-white mr-4">PROYUJ</div>
          <div className="text-sm text-slate-400">
            {interview?.title} • {new Date(interview?.date).toLocaleDateString()} • {interview?.start_time} -{" "}
            {interview?.end_time}
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <div className="px-3 py-1 rounded-full bg-green-100 text-green-800 text-xs font-medium">
            {interview?.status.charAt(0).toUpperCase() + interview?.status.slice(1).replace("_", " ")}
          </div>
          {/* <button
            onClick={() => setChatOpen(!chatOpen)}
            className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-white"
          >
            <MessageSquare className="h-5 w-5" />
          </button> */}
          {(user.role === "interviewer" || user.role === "admin") && (
            <button
              onClick={endInterview}
              className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-md text-sm font-medium"
            >
              End Interview
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Side - Video and Question */}
        <div className="w-1/2 border-r border-slate-800 flex flex-col">
          {/* Video Section - 60% */}
          <div className="h-3/5 bg-black relative">
            <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />

            {!remoteVideoRef.current?.srcObject && (
              <div className="absolute inset-0 flex items-center justify-center text-white text-center">
                <div>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-16 w-16 mx-auto mb-2 opacity-20"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                  </svg>
                  <p className="opacity-50">Waiting for the other participant to join...</p>
                </div>
              </div>
            )}

            <div className="absolute bottom-4 right-4 w-32 h-24 bg-slate-800 rounded-lg overflow-hidden shadow-lg">
              <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />

              {!isVideoOn && (
                <div className="absolute inset-0 flex items-center justify-center text-white text-center bg-slate-800 bg-opacity-80">
                  <div>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6 mx-auto opacity-50"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
                      />
                    </svg>
                    <p className="text-xs opacity-50">Camera off</p>
                  </div>
                </div>
              )}
            </div>

            <div className="absolute bottom-4 left-4 flex space-x-2">
              <button
                onClick={toggleMic}
                className={`p-2 rounded-full ${
                  isMicOn ? "bg-slate-700 hover:bg-slate-600" : "bg-red-500 hover:bg-red-600"
                }`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  {isMicOn ? (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                    />
                  ) : (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
                      strokeDasharray="2 2"
                    />
                  )}
                </svg>
              </button>
              <button
                onClick={toggleVideo}
                className={`p-2 rounded-full ${
                  isVideoOn ? "bg-slate-700 hover:bg-slate-600" : "bg-red-500 hover:bg-red-600"
                }`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  {isVideoOn ? (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                  ) : (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
                    />
                  )}
                </svg>
              </button>
            </div>
          </div>

          {/* Question Section - 40% */}
          <div className="h-2/5 bg-slate-900 overflow-y-auto p-4">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-lg font-medium text-white flex items-center">
                <FileText className="h-5 w-5 mr-2 text-indigo-400" />
                Coding Question
              </h2>
              {(user.role === "interviewer" || user.role === "admin") && (
                <button
                  onClick={() => setShowQuestionModal(true)}
                  className="text-xs px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md"
                >
                  {currentQuestion ? "Change Question" : "Select Question"}
                </button>
              )}
            </div>

            {currentQuestion ? (
              <div className="bg-slate-800 rounded-lg p-4 shadow-lg">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-medium text-white">{currentQuestion.title}</h3>
                  <div className="flex space-x-2">
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        currentQuestion.difficulty === "easy"
                          ? "bg-green-100 text-green-800"
                          : currentQuestion.difficulty === "medium"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                      }`}
                    >
                      {currentQuestion.difficulty.charAt(0).toUpperCase() + currentQuestion.difficulty.slice(1)}
                    </span>
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                      {currentQuestion.language}
                    </span>
                  </div>
                </div>
                <div className="mt-3 p-3 bg-slate-700 rounded-md">
                  <p className="text-slate-200 whitespace-pre-wrap">{currentQuestion.description}</p>
                </div>
                {currentQuestion.starter_code && (
                  <div className="mt-3">
                    <h4 className="text-sm font-medium text-slate-300 mb-1">Starter Code:</h4>
                    <pre className="p-3 bg-slate-700 rounded-md text-slate-200 text-sm overflow-auto">
                      {currentQuestion.starter_code}
                    </pre>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-500">
                <Code className="w-12 h-12 mb-3 opacity-30" />
                <p className="text-center">
                  {user.role === "interviewer" || user.role === "admin"
                    ? "No question selected. Click 'Select Question' to choose one."
                    : "Waiting for the interviewer to select a question."}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Side - Code Editor */}
        <div className="w-1/2 flex flex-col">
          <div className="flex-1 overflow-hidden">
            <div className="bg-slate-950 rounded-xl overflow-hidden shadow-2xl border border-slate-800 h-full">
              {/* Editor Header */}
              <div className="flex justify-between items-center px-4 py-3 bg-slate-900 border-b border-slate-800">
                <div className="flex items-center space-x-3">
                  <div className="flex space-x-2">
                    <span className="flex h-3 w-3 rounded-full bg-red-500"></span>
                    <span className="flex h-3 w-3 rounded-full bg-yellow-500"></span>
                    <span className="flex h-3 w-3 rounded-full bg-green-500"></span>
                  </div>
                  <span className="ml-4 text-slate-300 font-mono text-sm font-medium">
                    {codeLanguage.toUpperCase()} Editor
                  </span>
                </div>
                {(user.role=='candidate') && (
                  <div className="flex items-center space-x-2">
                  <Button
                    onClick={() => {
                      // Save code to database
                      api
                        .post(`/interviews/${id}/code`, {
                          code: editorValue,
                          language: codeLanguage,
                        })
                        .then(() => {
                          alert("Code submitted successfully!")
                        })
                        .catch((error) => {
                          console.error("Error submitting code:", error)
                          alert("Failed to submit code. Please try again.")
                        })
                    }}
                    variant="default"
                    size="sm"
                    className="mr-2 bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Submit Code
                  </Button>
                  <LanguageSelector language={codeLanguage} onSelect={handleLanguageChange} />
                </div>
                )}
              </div>

              {/* Editor Body */}
              <div ref={containerRef} className="relative flex flex-col h-full">
                {/* Code Editor Section */}
                <div className=" border-r border-slate-800 h-full" style={{ height: editorHeight }}>
                  <Editor
                    options={{
                      minimap: { enabled: false },
                      scrollBeyondLastLine: false,
                      fontSize: 14,
                      fontFamily: "'Fira Code', 'JetBrains Mono', monospace",
                      fontLigatures: true,
                      cursorSmoothCaretAnimation: "on",
                      cursorBlinking: "smooth",
                      scrollbar: {
                        vertical: "auto",
                        horizontal: "auto",
                        verticalScrollbarSize: 10,
                        horizontalScrollbarSize: 10,
                        useShadows: true,
                      },
                      padding: { top: 16, bottom: 16 },
                      automaticLayout: true,
                      lineNumbers: "on",
                      glyphMargin: false,
                      folding: true,
                      lineHeight: 1.6,
                      renderLineHighlight: "all",
                      bracketPairColorization: { enabled: true },
                      guides: { bracketPairs: true, indentation: true },
                    }}
                    height="100%"
                    theme="vs-dark"
                    language={codeLanguage}
                    value={editorValue}
                    onChange={(value) => {
                      setEditorValue(value)
                      handleCodeChange(value)
                    }}
                    onMount={(editor) => {
                      editorRef.current = editor
                      editor.focus()
                    }}
                  />
                </div>

                <div
                  className="cursor-row-resize h-3 bg-slate-800 hover:bg-blue-600 transition-colors flex items-center justify-center"
                  onMouseDown={handleResizeStart}
                >
                  <div className="w-10 h-1 bg-slate-600 rounded-full"></div>
                </div>

                {/* Output Section */}
                <Output editorRef={editorRef} language={codeLanguage} isFullscreen={false} />
              </div>
            </div>
          </div>
        </div>

        {/* Chat Sidebar */}
        <div
          className={`fixed inset-y-14 right-0 w-80 bg-slate-900 border-l border-slate-800 transform transition-transform duration-300 ease-in-out ${
            chatOpen ? "translate-x-0" : "translate-x-full"
          } z-20`}
        >
          <div className="flex flex-col h-full">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center">
              <h3 className="text-lg font-medium text-white">Chat</h3>
              <button onClick={() => setChatOpen(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 ? (
                <div className="text-center py-8 text-slate-500">No messages yet. Start the conversation!</div>
              ) : (
                messages.map((msg, index) => (
                  <div key={index} className={`flex ${msg.sender === "You" ? "justify-end" : "justify-start"}`}>
                    <div className={`flex gap-2 max-w-[80%] ${msg.sender === "You" ? "flex-row-reverse" : ""}`}>
                      <div className="h-8 w-8 rounded-full bg-slate-700 flex items-center justify-center">
                        <span className="text-slate-300 text-sm font-medium">{msg.sender[0]}</span>
                      </div>
                      <div>
                        <div
                          className={`rounded-lg p-3 ${
                            msg.sender === "You" ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-200"
                          }`}
                        >
                          {msg.text}
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          {msg.sender} • {msg.time}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={sendMessage} className="p-4 border-t border-slate-800 flex gap-2">
              <input
                type="text"
                placeholder="Type a message..."
                className="flex-1 px-3 py-2 bg-slate-800 border border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <button type="submit" className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                </svg>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Question Selection Modal */}
      {showQuestionModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-slate-900 rounded-lg overflow-hidden shadow-xl max-w-lg w-full">
            <div className="px-6 py-4 border-b border-slate-800">
              <h3 className="text-lg font-medium text-white">Select a Question</h3>
            </div>

            <div className="max-h-96 overflow-y-auto p-6">
              {questions.length === 0 ? (
                <p className="text-slate-400">No questions available.</p>
              ) : (
                <div className="space-y-3">
                  {questions.map((question) => (
                    <div
                      key={question.id}
                      className="p-3 border border-slate-800 rounded-md hover:bg-slate-800 cursor-pointer"
                      onClick={() => setQuestion(question.id)}
                    >
                      <div className="flex justify-between items-start">
                        <h4 className="text-md font-medium text-white">{question.title}</h4>
                        <div className="flex space-x-2">
                          <span
                            className={`px-2 py-1 text-xs rounded-full ${
                              question.difficulty === "easy"
                                ? "bg-green-100 text-green-800"
                                : question.difficulty === "medium"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : "bg-red-100 text-red-800"
                            }`}
                          >
                            {question.difficulty}
                          </span>
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                            {question.language}
                          </span>
                        </div>
                      </div>
                      <p className="mt-1 text-sm text-slate-400 line-clamp-2">{question.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-slate-800 flex justify-end">
              <button
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-md"
                onClick={() => setShowQuestionModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interviewer Feedback Form */}
      {(user.role === "interviewer" || user.role === "admin") && (
        <div className="fixed bottom-4 right-4 z-30">
          <button
            onClick={() => document.getElementById("feedback-form").classList.toggle("hidden")}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md shadow-lg"
          >
            Submit Feedback
          </button>

          <div
            id="feedback-form"
            className="hidden mt-2 p-4 bg-slate-900 rounded-lg shadow-xl border border-slate-800 w-80"
          >
            <h3 className="text-lg font-medium text-white mb-3">Interview Feedback</h3>

            <div className="space-y-3">
              <div>
                <label className="block text-sm text-slate-400 mb-1">Score (1-10)</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={feedbackScore}
                  onChange={(e) => setFeedbackScore(Number.parseInt(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Feedback</label>
                <textarea
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white"
                  rows="4"
                ></textarea>
              </div>
              <button
                onClick={submitFeedback}
                disabled={submittingFeedback || !feedbackText.trim()}
                className={`w-full px-4 py-2 rounded-md ${
                  submittingFeedback || !feedbackText.trim()
                    ? "bg-slate-700 text-slate-500 cursor-not-allowed"
                    : "bg-green-600 text-white hover:bg-green-700"
                }`}
              >
                {submittingFeedback ? "Submitting..." : "Submit Feedback"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Interview

