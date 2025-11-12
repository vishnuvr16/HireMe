
import { useState, useEffect, useRef, useContext } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { AuthContext } from "../contexts/AuthContext"
import LanguageSelector from "../components/LanguageSelector"
import { CODE_SNIPPETS } from "../components/constants"
import api from "../services/api"
import {
  X,
  MessageSquare,
  Code,
  FileText,
  Calendar,
  Clock,
  User,
  Briefcase,
  Mic,
  MicOff,
  Video,
  VideoOff,
  ScreenShare,
  StopCircle,
  Maximize,
  Minimize,
  CheckCircle,
  AlertTriangle,
} from "lucide-react"
import io from "socket.io-client"
import Editor from "@monaco-editor/react"
import { Button } from "@/components/ui/button"
import DashboardLayout from "@/components/DashboardLayout"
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
  const [feedback, setFeedback] = useState(null)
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
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isScreenSharing, setIsScreenSharing] = useState(false)
  const [isRunningCode, setIsRunningCode] = useState(false)
  const [codeOutput, setCodeOutput] = useState(null)
  const [userInput, setUserInput] = useState("")
  const [meetingState, setMeetingState] = useState("waiting") // waiting, connected, ended
  const [participantsCount, setParticipantsCount] = useState(0)
  const [isInterviewer, setIsInterviewer] = useState(false)
  const [isCandidate, setIsCandidate] = useState(false)
  const [otherParticipantName, setOtherParticipantName] = useState("")
  const [autoScreenShare, setAutoScreenShare] = useState(false)
  const [connectionAttempts, setConnectionAttempts] = useState(0)
  const [peerConnections, setPeerConnections] = useState({})

  const messagesEndRef = useRef(null)
  const localVideoRef = useRef(null)
  const remoteVideoRef = useRef(null)
  const screenShareRef = useRef(null)
  const editorRef = useRef(null)
  const timerRef = useRef(null)
  const socketRef = useRef(null)
  const codeChangeTimeoutRef = useRef(null)
  const containerRef = useRef(null)
  const fullscreenRef = useRef(null)
  const localStreamRef = useRef(null)
  const screenStreamRef = useRef(null)
  const peersRef = useRef({})

  // Determine if user is interviewer or candidate
  useEffect(() => {
    if (user && interview) {
      const isUserInterviewer =
        user.id === interview.interviewer_id || user.role === "interviewer" || user.role === "admin"
      const isUserCandidate = user.id === interview.candidate_id || user.role === "candidate"

      setIsInterviewer(isUserInterviewer)
      setIsCandidate(isUserCandidate)

      // Set other participant name
      if (isUserInterviewer && interview.candidate) {
        setOtherParticipantName(interview.candidate.name)
      } else if (isUserCandidate && interview.interviewer) {
        setOtherParticipantName(interview.interviewer.name)
      }

      // Auto screen share for candidate
      if (isUserCandidate && meetingState === "connected" && !isScreenSharing && autoScreenShare) {
        // startScreenShare()
      }
    }
  }, [user, interview, meetingState, isScreenSharing, autoScreenShare])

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
      if (interviewStatus === "active") {
        e.preventDefault()
        e.returnValue = "Are you sure you want to leave the interview? This action cannot be undone."
        return e.returnValue
      }
    }

    window.addEventListener("beforeunload", handleBeforeUnload)

    // Handle fullscreen mode
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange)

    // Handle keyboard shortcuts
    const handleKeyDown = (e) => {
      // Prevent F5 (refresh) and other navigation keys during active interview
      if (interviewStatus === "active" && (e.key === "F5" || (e.ctrlKey && e.key === "r"))) {
        e.preventDefault()
        return false
      }

      // Toggle fullscreen with F11
      if (e.key === "F11" && interviewStatus === "active") {
        e.preventDefault()
        toggleFullscreen()
        return false
      }
    }

    window.addEventListener("keydown", handleKeyDown)

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload)
      document.removeEventListener("fullscreenchange", handleFullscreenChange)
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [interviewStatus])

  // Fetch interview data and determine status
  useEffect(() => {
    const fetchInterview = async () => {
      try {
        const response = await api.get(`/interviews/${id}`)
        const interviewData = response.data.interview
        setInterview(interviewData)

        // Update interview status based on time
        updateInterviewStatus(interviewData)

        // if (interviewData.code) {
        //   setCode(interviewData.code)
        //   setCodeLanguage(interviewData.code_language || "javascript")
        //   setEditorValue(interviewData.code)
        // } else {
        //   setEditorValue(CODE_SNIPPETS[codeLanguage])
        // }
        setEditorValue(CODE_SNIPPETS[codeLanguage])


        if (interviewData.current_question_id && interviewData.current_question) {
          setCurrentQuestion(interviewData.current_question)
        }

        // Also fetch messages if available
        if (interviewData.messages) {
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
  }, [id, user?.id, currentTime])

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        const response = await api.get(`/feedback/interview/${id}`)
        const feedbackData = response.data.feedback
        setFeedback(feedbackData)
      } catch (error) {
        console.error("Error fetching feedback:", error)
        // Don't set error state here as feedback might not exist yet
      }
    }

    if (interviewStatus === "completed") {
      fetchFeedback()
    }
  }, [id, interviewStatus])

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
    let socketUrl
    let response

    const initialize = async () => {
      try {
        console.log("Initializing interview session...")

        // Initialize socket connection
        socketUrl = import.meta.env.VITE_APP_SOCKET_URL || "http://localhost:5000"
        console.log("Connecting to socket server:", socketUrl)
        socketRef.current = io(socketUrl)

        // Setup socket event listeners
        setupSocketListeners()

        // Setup WebRTC
        await setupWebRTC()

        // Fetch coding questions if user is interviewer
        if (user.role === "interviewer" || user.role === "admin") {
          response = await api.get("/coding-questions")
          setQuestions(response.data.questions)
        }

        // Set auto screen share for candidate
        if (user.role === "candidate") {
          setAutoScreenShare(true)
        }
      } catch (error) {
        console.error("Error initializing interview session:", error)
        setError("Failed to initialize interview session. Please check your camera and microphone permissions.")
      }
    }

    if (canJoin && interviewStatus === "active") {
      initialize()
    }

    return () => {
      // Cleanup resources
      if (socketRef.current) {
        socketRef.current.disconnect()
      }

      if (codeChangeTimeoutRef.current) {
        clearTimeout(codeChangeTimeoutRef.current)
      }

      // Stop all media streams
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => track.stop())
      }

      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((track) => track.stop())
      }

      // Close all peer connections
      Object.values(peerConnections).forEach((pc) => {
        if (pc) {
          try {
            pc.close()
          } catch (err) {
            console.error("Error closing peer connection:", err)
          }
        }
      })
    }
  }, [canJoin, interviewStatus, id, user?.id])

  const initializeInterviewSession = async () => {
    try {
      console.log("Initializing interview session...")

      // Check media permissions first
      const permissions = await checkMediaPermissions()
      if (!permissions.hasAudio && !permissions.hasVideo) {
        throw new Error("Camera and microphone permissions are required for the interview.")
      }

      // Initialize socket connection
      const socketUrl = process.env.REACT_APP_SOCKET_URL || "http://localhost:3001"
      console.log("Connecting to socket server:", socketUrl)
      socketRef.current = io(socketUrl)

      // Setup socket event listeners
      setupSocketListeners()

      // Setup WebRTC
      await setupWebRTC()

      // Fetch coding questions if user is interviewer
      if (user.role === "interviewer" || user.role === "admin") {
        const response = await api.get("/coding-questions")
        setQuestions(response.data.questions)
      }

      // Set auto screen share for candidate
      if (user.role === "candidate") {
        setAutoScreenShare(true)
      }
    } catch (error) {
      console.error("Error initializing interview session:", error)
      setError("Failed to initialize interview session. Please check your camera and microphone permissions.")
    }
  }

  const setupSocketListeners = () => {
    if (!socketRef.current) return

    // User joined the room
    socketRef.current.on("user-joined", (userData) => {
      console.log("User joined:", userData);
      setParticipantsCount((prev) => prev + 1);
      setOtherParticipantName(userData.userName);
      setMeetingState("connected");
  
      // Ensure peer connection is created immediately
      const pc = createPeerConnection(userData.socketId, true);
      if (!peerConnections[userData.socketId]) {
        setPeerConnections((prev) => ({
          ...prev,
          [userData.socketId]: pc,
        }));
      }
    });

    // Existing users in the room
    socketRef.current.on("all-users", (users) => {
      console.log("All users in room:", users)

      // Update participants count
      setParticipantsCount(users.length + 1) // +1 for current user

      if (users.length > 0) {
        // Set other participant name
        setOtherParticipantName(users[0].userName)

        // Update meeting state
        setMeetingState("connected")

        // Create WebRTC connections with existing users
        users.forEach((userData) => {
          createPeerConnection(userData.socketId, false)
        })

        // Auto screen share for candidate
        if (isCandidate && autoScreenShare && !isScreenSharing) {
          setTimeout(() => {
            // startScreenShare()
          }, 2000) // Delay to ensure connection is established
        }
      }
    })

    // Handle ICE candidate
    socketRef.current.on("ice-candidate", (data) => {
      console.log("Received ICE candidate from:", data.from)

      const pc = peerConnections[data.from]
      if (pc) {
        pc.addIceCandidate(new RTCIceCandidate(data.candidate))
          .then(() => console.log("Added ICE candidate successfully"))
          .catch((err) => console.error("Error adding ICE candidate:", err))
      } else {
        console.warn("Received ICE candidate for unknown peer:", data.from)
      }
    })

    // Handle offer
    socketRef.current.on("offer", async (data) => {
      console.log("Received offer from:", data.from)

      const pc = peerConnections[data.from] || createPeerConnection(data.from, false)

      try {
        await pc.setRemoteDescription(new RTCSessionDescription(data.offer))
        console.log("Set remote description from offer")

        const answer = await pc.createAnswer({
          offerToReceiveAudio: true,
          offerToReceiveVideo: true,
          voiceActivityDetection: false,
        })

        await pc.setLocalDescription(answer)
        console.log("Set local description for answer")

        socketRef.current.emit("answer", {
          to: data.from,
          answer: answer,
        })
        console.log("Sent answer to:", data.from)
      } catch (err) {
        console.error("Error handling offer:", err)
      }
    })

    // Handle answer
    socketRef.current.on("answer", async (data) => {
      console.log("Received answer from:", data.from)

      const pc = peerConnections[data.from]
      if (pc) {
        try {
          await pc.setRemoteDescription(new RTCSessionDescription(data.answer))
          console.log("Set remote description from answer")
        } catch (err) {
          console.error("Error setting remote description:", err)
        }
      } else {
        console.warn("Received answer for unknown peer:", data.from)
      }
    })

    // User disconnected
    socketRef.current.on("user-disconnected", (userData) => {
      console.log("User disconnected:", userData)

      // Update participants count
      setParticipantsCount((prev) => Math.max(0, prev - 1))

      // Close and remove the peer connection
      const pc = peerConnections[userData.socketId]
      if (pc) {
        pc.close()
        setPeerConnections((prev) => {
          const newConnections = { ...prev }
          delete newConnections[userData.socketId]
          return newConnections
        })
      }

      // Update meeting state if other participant left
      if (participantsCount - 1 < 2) {
        setMeetingState("waiting")
      }
    })

    // Screen share updates
    socketRef.current.on("screen-share-update", (data) => {
      console.log("Screen share update received:", data)

      // Update UI to show that the other user is screen sharing
      if (data.isSharing) {
        console.log("Remote user is sharing screen")

        // Only update UI if it's not our own screen share event
        if (data.userId !== user.id) {
          setIsScreenSharing(true)

          // For the receiver, we need to ensure we're showing the remote stream
          // The actual screen content will come through the ontrack event of the peer connection
          if (remoteVideoRef.current) {
            console.log("Ensuring remote video element is ready to display screen share")

            // Make sure the remote video is not muted and volume is up
            remoteVideoRef.current.muted = false
            remoteVideoRef.current.volume = 1.0

            // If we already have a stream, make sure it's playing
            if (remoteVideoRef.current.srcObject) {
              remoteVideoRef.current.play().catch((err) => {
                console.warn("Error playing remote video:", err)
              })
            }
          }
        }
      } else {
        console.log("Remote user stopped sharing screen")
        // Only update UI if it's not our own screen share event
        if (data.userId !== user.id) {
          setIsScreenSharing(false)
        }
      }
    })

    // Interview ended by interviewer
    socketRef.current.on("interview-ended", () => {
      console.log("Interview ended by interviewer")

      // Clean up resources
      cleanupResources()

      // Update interview status
      setInterviewStatus("completed")

      // Navigate to dashboard
      alert("The interviewer has ended the interview.")
      navigate("/dashboard")
    })

    // Code updates
    socketRef.current.on("code-update", (data) => {
      if (data.userId !== user.id) {
        setCode(data.code)
        setCodeLanguage(data.language)
        setEditorValue(data.code)
        setIsTyping(true)

        // Clear the typing indicator after 1 second
        setTimeout(() => {
          setIsTyping(false)
        }, 1000)
      }
    })

    // Chat messages
    socketRef.current.on("chat-message", (data) => {
      const newMessage = {
        sender: data.userId === user.id ? "You" : data.userName,
        text: data.message,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      }

      setMessages((prev) => [...prev, newMessage])
    })

    // Question updates
    socketRef.current.on("question-update", (data) => {
      setCurrentQuestion(data.question)
    })
  }

  // Setup WebRTC
  const setupWebRTC = async () => {
    try {
      console.log("Setting up WebRTC...")

      // Get user media (camera and microphone) with explicit constraints
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 },
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      })

      console.log(
        "Local stream obtained with tracks:",
        stream.getTracks().map((t) => `${t.kind}: ${t.label} (enabled: ${t.enabled})`),
      )

      // Ensure audio is enabled
      stream.getAudioTracks().forEach((track) => {
        track.enabled = true
        console.log(`Audio track ${track.label} enabled: ${track.enabled}`)
      })

      // Save the stream reference
      localStreamRef.current = stream

      // Display local video
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream
        localVideoRef.current.muted = true // Mute local video to prevent echo

        // Try to play the video (may be needed for some browsers)
        localVideoRef.current.play().catch((err) => {
          console.warn("Error auto-playing local video:", err)
        })
      }

      // Join the room
      console.log("Joining room:", id)
      socketRef.current.emit("join-room", {
        interviewId: id,
        userId: user.id,
        userName: user.name,
        role: user.role,
      })

      return stream
    } catch (error) {
      console.error("Error accessing media devices:", error)
      throw new Error("Failed to access camera and microphone. Please check your permissions.")
    }
  }

  const createPeerConnection = (remoteSocketId, isInitiator) => {
    console.log(`Creating peer connection with ${remoteSocketId} (initiator: ${isInitiator})`)

    try {
      // Create a new RTCPeerConnection with more STUN servers for better connectivity
      const pc = new RTCPeerConnection({
        iceServers: [
          { urls: "stun:stun.l.google.com:19302" },
          { urls: "stun:stun1.l.google.com:19302" },
          { urls: "stun:stun2.l.google.com:19302" },
          { urls: "stun:stun3.l.google.com:19302" },
          { urls: "stun:stun4.l.google.com:19302" },
          { urls: "stun:stun.ekiga.net" },
          { urls: "stun:stun.ideasip.com" },
          { urls: "stun:stun.schlund.de" },
          { urls: "stun:stun.stunprotocol.org:3478" },
          { urls: "stun:stun.voiparound.com" },
          { urls: "stun:stun.voipbuster.com" },
          { urls: "stun:stun.voipstunt.com" },
          { urls: "stun:stun.voxgratia.org" },
          // Add TURN servers for better connectivity through firewalls
          {
            urls: "turn:openrelay.metered.ca:80",
            username: "openrelayproject",
            credential: "openrelayproject",
          },
          {
            urls: "turn:openrelay.metered.ca:443",
            username: "openrelayproject",
            credential: "openrelayproject",
          },
        ],
      })

      // Add local tracks to the connection
      if (localStreamRef.current) {
        console.log("Adding local tracks to peer connection")
        localStreamRef.current.getTracks().forEach((track) => {
          console.log(`Adding track to peer connection: ${track.kind} (enabled: ${track.enabled})`)
          pc.addTrack(track, localStreamRef.current)
        })
      } else {
        console.warn("No local stream available when creating peer connection")
      }

      // Handle ICE candidates
      pc.onicecandidate = (event) => {
        if (event.candidate) {
          console.log("Generated ICE candidate for:", remoteSocketId)
          socketRef.current.emit("ice-candidate", {
            to: remoteSocketId,
            candidate: event.candidate,
          })
        }
      }

      // Log ICE connection state changes
      pc.oniceconnectionstatechange = () => {
        console.log("ICE connection state changed:", pc.iceConnectionState)

        if (pc.iceConnectionState === "failed") {
          console.log("ICE connection failed - restarting ICE")
          pc.restartIce()
        }
      }

      // Handle connection state changes
      pc.onconnectionstatechange = () => {
        console.log("Connection state changed:", pc.connectionState)

        if (pc.connectionState === "connected") {
          console.log("Peer connection established successfully!")
          setMeetingState("connected")
        } else if (
          pc.connectionState === "failed" ||
          pc.connectionState === "disconnected" ||
          pc.connectionState === "closed"
        ) {
          console.log("Peer connection failed or closed")

          // Try to reconnect if the connection failed
          if (pc.connectionState === "failed" && connectionAttempts < 3) {
            console.log("Attempting to reconnect...")
            setConnectionAttempts((prev) => prev + 1)

            // Close the failed connection
            pc.close()

            // Create a new connection after a delay
            setTimeout(() => {
              createPeerConnection(remoteSocketId, true)
            }, 2000)
          }
        }
      }

      // Handle incoming tracks
      pc.ontrack = (event) => {
        console.log("Received track:", event.track.kind, "enabled:", event.track.enabled)

        if (event.streams && event.streams[0]) {
          const remoteStream = event.streams[0]
          console.log(
            "Received remote stream with tracks:",
            remoteStream
              .getTracks()
              .map((t) => `${t.kind}: ${t.label} (enabled: ${t.enabled})`)
              .join(", "),
          )

          // Set the remote stream to the video element
          if (remoteVideoRef.current) {
            console.log("Setting remote stream to video element")

            // Store the stream for later reference
            remoteVideoRef.current.srcObject = remoteStream

            // Make sure audio is unmuted on the remote video element
            remoteVideoRef.current.muted = false
            remoteVideoRef.current.volume = 1.0

            // Try to play the video (may be needed for some browsers)
            remoteVideoRef.current.play().catch((err) => {
              console.warn("Error auto-playing remote video:", err)

              // Try again with user interaction
              const playPromise = remoteVideoRef.current.play()
              if (playPromise !== undefined) {
                playPromise.catch((error) => {
                  console.warn("Playback prevented by browser:", error)

                  // Show a play button or message to the user
                  alert("Please click on the video to enable playback")

                  // Add a click event listener to play the video when the user clicks
                  remoteVideoRef.current.addEventListener("click", () => {
                    remoteVideoRef.current.play().catch((err) => {
                      console.error("Still can't play video after click:", err)
                    })
                  })
                })
              }
            })

            // Update meeting state
            setMeetingState("connected")
          }

          // If this is a screen share stream (check based on track labels or other properties)
          // Screen share tracks often have "screen" in their label
          const isScreenShare = remoteStream
            .getVideoTracks()
            .some(
              (track) =>
                track.label.toLowerCase().includes("screen") ||
                track.label.toLowerCase().includes("display") ||
                track.label.toLowerCase().includes("tab"),
            )

          if (isScreenShare) {
            console.log("Detected screen share stream based on track labels")
            setIsScreenSharing(true)
          }
        }
      }

      // If we're the initiator, create and send an offer
      if (isInitiator) {
        console.log("Creating offer as initiator")
        pc.createOffer({
          offerToReceiveAudio: true,
          offerToReceiveVideo: true,
          voiceActivityDetection: false, // Disable VAD for better audio quality
        })
          .then((offer) => {
            console.log("Setting local description")
            return pc.setLocalDescription(offer)
          })
          .then(() => {
            console.log("Sending offer to:", remoteSocketId)
            socketRef.current.emit("offer", {
              to: remoteSocketId,
              offer: pc.localDescription,
            })
          })
          .catch((err) => console.error("Error creating offer:", err))
      }

      // Store the peer connection
      setPeerConnections((prev) => ({
        ...prev,
        [remoteSocketId]: pc,
      }))

      return pc
    } catch (error) {
      console.error("Error creating peer connection:", error)
      return null
    }
  }

  const startScreenShare = async () => {
    try {
      console.log("Starting screen share...")

      // Request screen sharing with more specific constraints
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          cursor: "always",
          displaySurface: "monitor",
          logicalSurface: true,
          frameRate: { ideal: 30 },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      })

      console.log(
        "Screen share stream obtained with tracks:",
        screenStream.getTracks().map((t) => `${t.kind}: ${t.label} (enabled: ${t.enabled})`),
      )

      // Save the screen stream reference
      screenStreamRef.current = screenStream

      // Display the screen share locally first to verify it's working
      if (screenShareRef.current) {
        console.log("Setting screen share to local display element")
        screenShareRef.current.srcObject = screenStream
        screenShareRef.current.muted = true // Mute to prevent echo

        // Force play to ensure it's visible
        screenShareRef.current.play().catch((err) => {
          console.warn("Error playing local screen share:", err)
        })
      }

      // Also display in the remote video element for the sharer to see their own screen
      if (remoteVideoRef.current) {
        console.log("Setting screen share to remote display element for local preview")
        remoteVideoRef.current.srcObject = screenStream

        // Force play to ensure it's visible
        remoteVideoRef.current.play().catch((err) => {
          console.warn("Error playing remote screen share:", err)
        })
      }

      // Replace tracks in all peer connections
      Object.values(peerConnections).forEach((pc) => {
        console.log("Replacing tracks in peer connection:", pc)

        // Get all senders
        const senders = pc.getSenders()
        console.log(
          "Current senders:",
          senders.map((s) => (s.track ? `${s.track.kind}: ${s.track.label}` : "no track")),
        )

        // Replace video track
        const videoTrack = screenStream.getVideoTracks()[0]
        if (videoTrack) {
          console.log("Got screen share video track:", videoTrack.label, "enabled:", videoTrack.enabled)

          // Find video sender
          const videoSender = senders.find((sender) => sender.track && sender.track.kind === "video")

          if (videoSender) {
            console.log("Found video sender, replacing track")
            videoSender
              .replaceTrack(videoTrack)
              .then(() => {
                console.log("Video track replaced successfully")

                // Verify the track was replaced
                const currentTrack = videoSender.track
                console.log(
                  "Current track after replacement:",
                  currentTrack
                    ? `${currentTrack.kind}: ${currentTrack.label} (enabled: ${currentTrack.enabled})`
                    : "no track",
                )
              })
              .catch((err) => {
                console.error("Error replacing video track:", err)

                // Try alternative approach - remove and add track
                try {
                  console.log("Trying alternative approach - remove and add track")
                  pc.removeTrack(videoSender)
                  pc.addTrack(videoTrack, screenStream)
                  console.log("Track removed and added successfully")
                } catch (altErr) {
                  console.error("Alternative approach failed:", altErr)
                }
              })
          } else {
            console.log("No video sender found, adding track directly")
            pc.addTrack(videoTrack, screenStream)
          }
        }

        // Replace audio track if available
        const audioTrack = screenStream.getAudioTracks()[0]
        if (audioTrack) {
          console.log("Got screen share audio track:", audioTrack.label, "enabled:", audioTrack.enabled)

          const audioSender = senders.find((sender) => sender.track && sender.track.kind === "audio")

          if (audioSender) {
            console.log("Found audio sender, replacing track")
            audioSender
              .replaceTrack(audioTrack)
              .then(() => console.log("Audio track replaced successfully"))
              .catch((err) => {
                console.error("Error replacing audio track:", err)

                // Try alternative approach
                try {
                  console.log("Trying alternative approach for audio - remove and add track")
                  pc.removeTrack(audioSender)
                  pc.addTrack(audioTrack, screenStream)
                  console.log("Audio track removed and added successfully")
                } catch (altErr) {
                  console.error("Alternative approach for audio failed:", altErr)
                }
              })
          } else {
            console.log("No audio sender found, adding track directly")
            pc.addTrack(audioTrack, screenStream)
          }
        }

        // Force ICE renegotiation to ensure the new tracks are transmitted
        try {
          console.log("Creating new offer to renegotiate connection")
          pc.createOffer({ iceRestart: true })
            .then((offer) => pc.setLocalDescription(offer))
            .then(() => {
              console.log("Local description set, sending new offer")
              // Find the remote socket ID for this peer connection
              const remoteSocketId = Object.keys(peerConnections).find((id) => peerConnections[id] === pc)
              if (remoteSocketId && socketRef.current) {
                socketRef.current.emit("offer", {
                  to: remoteSocketId,
                  offer: pc.localDescription,
                })
              }
            })
            .catch((err) => console.error("Error during renegotiation:", err))
        } catch (err) {
          console.error("Error initiating renegotiation:", err)
        }
      })

      // Handle the case when user stops sharing via the browser UI
      screenStream.getVideoTracks()[0].onended = () => {
        console.log("Screen sharing ended by browser UI")
        stopScreenShare()
      }

      setIsScreenSharing(true)

      // Notify others that screen sharing has started
      if (socketRef.current) {
        socketRef.current.emit("screen-share-status", {
          interviewId: id,
          userId: user.id,
          userName: user.name,
          isSharing: true,
          timestamp: Date.now(),
        })
      }
    } catch (error) {
      console.error("Error starting screen share:", error)
      alert("Failed to share screen. Please try again.")
    }
  }

  const stopScreenShare = async () => {
    try {
      console.log("Stopping screen share...")

      // Stop screen sharing
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((track) => {
          track.stop()
        })
        screenStreamRef.current = null
      }

      // Switch back to camera for all peer connections
      if (localStreamRef.current) {
        Object.values(peerConnections).forEach((pc) => {
          const senders = pc.getSenders()

          // Replace video track with camera
          const videoTrack = localStreamRef.current.getVideoTracks()[0]
          if (videoTrack) {
            const videoSender = senders.find((sender) => sender.track && sender.track.kind === "video")

            if (videoSender) {
              console.log("Replacing screen share with camera video")
              videoSender.replaceTrack(videoTrack)
            }
          }

          // Replace audio track with microphone
          const audioTrack = localStreamRef.current.getAudioTracks()[0]
          if (audioTrack) {
            const audioSender = senders.find((sender) => sender.track && sender.track.kind === "audio")

            if (audioSender) {
              console.log("Replacing screen audio with microphone audio")
              audioSender.replaceTrack(audioTrack)
            }
          }
        })
      }

      // Update local video display
      if (localVideoRef.current && localStreamRef.current) {
        localVideoRef.current.srcObject = localStreamRef.current
      }

      setIsScreenSharing(false)

      // Notify others that screen sharing has stopped
      if (socketRef.current) {
        socketRef.current.emit("screen-share-status", {
          interviewId: id,
          userId: user.id,
          isSharing: false,
          timestamp: Date.now(),
        })
      }
    } catch (error) {
      console.error("Error stopping screen share:", error)
    }
  }

  const cleanupResources = () => {
    // Stop all media streams
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => {
        track.stop()
      })
      localStreamRef.current = null
    }

    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((track) => {
        track.stop()
      })
      screenStreamRef.current = null
    }

    // Close all peer connections
    Object.values(peerConnections).forEach((pc) => {
      pc.close()
    })
    setPeerConnections({})

    // Disconnect socket
    if (socketRef.current) {
      socketRef.current.disconnect()
    }
  }

  useEffect(() => {
    // Scroll to bottom of messages
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const toggleMic = () => {
    if (localStreamRef.current) {
      const audioTracks = localStreamRef.current.getAudioTracks()

      if (audioTracks.length === 0) {
        console.warn("No audio tracks found in local stream")
        return
      }

      // Toggle the enabled state of all audio tracks
      const newState = !audioTracks[0].enabled

      audioTracks.forEach((track) => {
        console.log(`Toggling audio track: ${track.label}, current state: ${track.enabled} -> ${newState}`)
        track.enabled = newState
      })

      // Update the UI state
      setIsMicOn(newState)

      console.log(`Microphone is now ${newState ? "ON" : "OFF"}`)

      // Also update the audio track in all peer connections
      Object.values(peerConnections).forEach((pc) => {
        const senders = pc.getSenders()
        const audioSender = senders.find((sender) => sender.track && sender.track.kind === "audio")

        if (audioSender && audioSender.track) {
          console.log(`Updating audio track state in peer connection: ${newState}`)
          audioSender.track.enabled = newState
        }
      })
    }
  }

  const toggleVideo = () => {
    if (localStreamRef.current) {
      const videoTracks = localStreamRef.current.getVideoTracks()

      if (videoTracks.length === 0) {
        console.warn("No video tracks found in local stream")
        return
      }

      // Toggle the enabled state of all video tracks
      const newState = !videoTracks[0].enabled

      videoTracks.forEach((track) => {
        console.log(`Toggling video track: ${track.label}, current state: ${track.enabled} -> ${newState}`)
        track.enabled = newState
      })

      // Update the UI state
      setIsVideoOn(newState)

      console.log(`Camera is now ${newState ? "ON" : "OFF"}`)

      // Also update the video track in all peer connections
      // Object.values(peerConnections).forEach((pc) => {
      //   const senders = pc.getSenders()
      //   const videoSender = senders.find((sender) => sender.track && sender.track.kind === "video")

      //   if (videoSender && videoSender.track) {
      //     console.log(`Updating video track state in peer connection: ${newState}`)
      //     videoSender.track.enabled = newState
      //   }
      // })
    }
  }

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      // Enter fullscreen
      if (fullscreenRef.current && fullscreenRef.current.requestFullscreen) {
        fullscreenRef.current.requestFullscreen().catch((err) => {
          console.warn("Error attempting to enable fullscreen:", err)
        })
      }
    } else {
      // Exit fullscreen
      if (document.exitFullscreen) {
        document.exitFullscreen()
      }
    }
  }

  const sendMessage = (e) => {
    e.preventDefault()
    if (!message.trim()) return

    const newMessage = {
      sender: "You",
      text: message,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }

    setMessages((prev) => [...prev, newMessage])
    // Send message via socket
    if (socketRef.current) {
      socketRef.current.emit("chat-message", {
        interviewId: id,
        userId: user.id,
        userName: user.name,
        message: message.trim(),
      })
    }

    setMessage("")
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
        socketRef.current.emit("code-update", {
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
    setCodeLanguage(newLanguage)

    // Only set the editor value to the snippet if it's empty or matches a previous snippet
    if (!editorValue || Object.values(CODE_SNIPPETS).some((snippet) => editorValue === snippet)) {
      setEditorValue(CODE_SNIPPETS[newLanguage] || "")
    }

    // Emit language change to other users
    if (socketRef.current) {
      socketRef.current.emit("code-update", {
        interviewId: id,
        userId: user.id,
        code: editorValue,
        language: newLanguage,
      })
    }
  }

  const runCode = async () => {
    if (!editorValue.trim()) return

    setIsRunningCode(true)
    setCodeOutput(null)

    try {
      const response = await api.post("/execute-code", {
        code: editorValue,
        language: codeLanguage,
        input: userInput,
      })

      setCodeOutput({
        success: !response.data.error,
        output: response.data.output || "No output",
        error: response.data.error,
        executionTime: response.data.execution_time,
      })
    } catch (error) {
      console.error("Error executing code:", error)
      setCodeOutput({
        success: false,
        output: "Error executing code",
        error: error.message,
        executionTime: null,
      })
    } finally {
      setIsRunningCode(false)
    }
  }

  const setQuestion = async (questionId) => {
    try {
      const response = await api.post(`/interviews/${id}/question`, {
        question_id: questionId,
      })

      const updatedQuestion = response.data.interview.current_question
      setCurrentQuestion(updatedQuestion)
      setShowQuestionModal(false)

      // Notify other participants about the question change
      if (socketRef.current) {
        socketRef.current.emit("question-update", {
          interviewId: id,
          userId: user.id,
          question: updatedQuestion,
        })
      }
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
      await api.put(`/interviews/${id}`, {
        status: "completed",
      })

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

        // Notify other participants that the interview has ended
        if (socketRef.current) {
          socketRef.current.emit("end-interview", id)
        }

        // Clean up resources
        cleanupResources()

        // Exit fullscreen if active
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen()
        }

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

  const checkMediaPermissions = async () => {
    try {
      console.log("Checking media permissions...")

      // Try to access media devices
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: true,
      })

      // Check if we have audio and video tracks
      const hasAudio = stream.getAudioTracks().length > 0
      const hasVideo = stream.getVideoTracks().length > 0

      console.log("Media permissions:", {
        audio: hasAudio ? "granted" : "denied",
        video: hasVideo ? "granted" : "denied",
      })

      // Stop the test stream
      stream.getTracks().forEach((track) => track.stop())

      return { hasAudio, hasVideo }
    } catch (error) {
      console.error("Media permission check failed:", error)
      return { hasAudio: false, hasVideo: false }
    }
  }

  const checkAndFixConnections = () => {
    console.log("Checking and fixing WebRTC connections...")

    Object.entries(peerConnections).forEach(([socketId, pc]) => {
      console.log(`Checking connection with ${socketId}...`)

      // Check connection state
      console.log(`Connection state: ${pc.connectionState}, ICE state: ${pc.iceConnectionState}`)

      if (pc.connectionState === "failed" || pc.iceConnectionState === "failed") {
        console.log("Connection is failed, attempting to restart ICE")
        pc.restartIce()

        // Create a new offer to restart the connection
        pc.createOffer({ iceRestart: true })
          .then((offer) => pc.setLocalDescription(offer))
          .then(() => {
            console.log("Sending new offer after ICE restart")
            socketRef.current.emit("offer", {
              to: socketId,
              offer: pc.localDescription,
            })
          })
          .catch((err) => console.error("Error creating offer for ICE restart:", err))
      }

      // Check if we have senders with tracks
      const senders = pc.getSenders()
      console.log(`Connection has ${senders.length} senders`)

      senders.forEach((sender) => {
        if (sender.track) {
          console.log(`Sender has track: ${sender.track.kind}, enabled: ${sender.track.enabled}`)
        } else {
          console.log("Sender has no track")
        }
      })

      // If we're screen sharing, make sure the track is being sent
      if (isScreenSharing && screenStreamRef.current) {
        const videoTrack = screenStreamRef.current.getVideoTracks()[0]
        if (videoTrack) {
          const videoSender = senders.find((s) => s.track && s.track.kind === "video")

          if (videoSender && videoSender.track.id !== videoTrack.id) {
            console.log("Screen share track is not being sent, replacing track")
            videoSender
              .replaceTrack(videoTrack)
              .then(() => console.log("Track replaced successfully"))
              .catch((err) => console.error("Error replacing track:", err))
          }
        }
      }
    })
  }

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
    const isUserCandidate = user?.role === "candidate"
    const otherPerson = isUserCandidate ? interview?.interviewer : interview?.candidate

    return (
      <DashboardLayout>
        <div className="h-screen overflow-hidden  text-white flex flex-col">
        {/* Header */}
        {/* <div className="h-14 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4">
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
        </div> */}

        {/* Main Content */}
        <div className="flex-1 overflow-auto p-6">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white text-black rounded-lg shadow-lg overflow-hidden mb-6">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h1 className="text-2xl font-bold text-black">{interview?.title}</h1>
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
                    <h2 className="text-lg font-medium text-gray-900 mb-4">Interview Details</h2>
                    <div className="space-y-4">
                      <div className="flex items-start">
                        <Calendar className="h-5 w-5 text-gray-800 mt-0.5 mr-3" />
                        <div>
                          <p className="text-sm font-medium text-gray-800-300">Date</p>
                          <p className="text-sm text-gray-800">
                            {new Date(interview?.date).toLocaleDateString("en-US", {
                              weekday: "long",
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start">
                        <Clock className="h-5 w-5 text-gray-800 mt-0.5 mr-3" />
                        <div>
                          <p className="text-sm font-medium text-gray-800">Time</p>
                          <p className="text-sm text-gray-800">
                            {interview?.start_time} - {interview?.end_time}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start">
                        <User className="h-5 w-5 text-gray-800 mt-0.5 mr-3" />
                        <div>
                          <p className="text-sm font-medium text-gray-800">
                            {isUserCandidate ? "Interviewer" : "Candidate"}
                          </p>
                          <p className="text-sm text-gray-800">{otherPerson?.name || "Not assigned"}</p>
                        </div>
                      </div>

                      {interview?.position && (
                        <div className="flex items-start">
                          <Briefcase className="h-5 w-5 text-gray-800 mt-0.5 mr-3" />
                          <div>
                            <p className="text-sm font-medium text-gray-800">Position</p>
                            <p className="text-sm text-gray-800">{interview.position}</p>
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
                          This interview is scheduled for {new Date(interview?.date).toLocaleDateString()} at{" "}
                          {interview?.start_time}.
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
                          This interview was completed on {new Date(interview?.date).toLocaleDateString()}.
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
                                      star <= feedback.score / 2 ? "text-yellow-400" : "text-slate-600"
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
                                <p className="text-sm text-slate-400 bg-slate-700 p-3 rounded">{feedback.remarks}</p>
                              </div>
                            )}
                          </div>
                        )}

                        {!feedback && (user.role === "interviewer" || user.role === "admin") && (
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

                {interview?.code && (
                  <div className="mt-6">
                    <h2 className="text-xl font-bold text-black mb-2">Submitted Code</h2>
                    <div className="bg-slate-800 rounded-lg p-4 overflow-auto">
                      <pre className="text-slate-200 font-mono text-sm whitespace-pre-wrap">{interview.code}</pre>
                    </div>
                    <p className="mt-2 text-sm text-slate-800">Language: {interview.code_language || codeLanguage}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      </DashboardLayout>
    )
  }

  // Active interview view (full screen mode)
  return (
    <div ref={fullscreenRef} className="h-screen w-screen overflow-hidden bg-slate-950 text-white flex flex-col">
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
          <div
            className={`px-3 py-1 rounded-full text-xs font-medium ${
              meetingState === "connected" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
            }`}
          >
            {meetingState === "connected" ? "Active" : "Waiting for participants"}
          </div>
          <button
            onClick={() => setChatOpen(!chatOpen)}
            className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-white"
          >
            <MessageSquare className="h-5 w-5" />
          </button>
          <button onClick={toggleFullscreen} className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-white">
            {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
          </button>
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
            {isScreenSharing ? (
              <video ref={screenShareRef} autoPlay playsInline className="w-full h-full object-contain" />
            ) : (
              <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
            )}

            {meetingState !== "connected" && (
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
                  <p className="opacity-50">Waiting for {otherParticipantName || "the other participant"} to join...</p>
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
                {isMicOn ? <Mic className="h-5 w-5 text-white" /> : <MicOff className="h-5 w-5 text-white" />}
              </button>
              <button
                onClick={toggleVideo}
                className={`p-2 rounded-full ${
                  isVideoOn ? "bg-slate-700 hover:bg-slate-600" : "bg-red-500 hover:bg-red-600"
                }`}
              >
                {isVideoOn ? <Video className="h-5 w-5 text-white" /> : <VideoOff className="h-5 w-5 text-white" />}
              </button>
              {isCandidate && (
                <button
                  onClick={isScreenSharing ? stopScreenShare : startScreenShare}
                  className={`p-2 rounded-full ${
                    isScreenSharing ? "bg-red-500 hover:bg-red-600" : "bg-slate-700 hover:bg-slate-600"
                  }`}
                >
                  {isScreenSharing ? (
                    <StopCircle className="h-5 w-5 text-white" />
                  ) : (
                    <ScreenShare className="h-5 w-5 text-white" />
                  )}
                </button>
              )}
            </div>
            {/* <button
              onClick={checkAndFixConnections}
              className="p-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white absolute top-4 right-4"
              title="Fix Connection"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z"
                  clipRule="evenodd"
                />
              </svg>
            </button> */}

            {/* Screen sharing status indicator */}
            {isScreenSharing && (
              <div className="absolute top-4 left-4 bg-black bg-opacity-50 px-3 py-1 rounded-full text-xs flex items-center">
                <span className="w-2 h-2 bg-red-500 rounded-full mr-2 animate-pulse"></span>
                <span>Screen sharing</span>
              </div>
            )}

            {/* Waiting for candidate to share screen (interviewer view) */}
            {isInterviewer && meetingState === "connected" && !isScreenSharing && (
              <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-50 px-3 py-1 rounded-full text-xs">
                Waiting for candidate to share screen...
              </div>
            )}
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
          <div ref={containerRef} className="flex-1 overflow-hidden">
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
                  {isTyping && <span className="text-xs text-blue-400 animate-pulse">Someone is typing...</span>}
                </div>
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
              </div>

              {/* Editor Body */}
              <div className="relative flex flex-col h-[calc(100%-48px)]">
                {/* Code Editor Section */}
                <div style={{ height: editorHeight }}>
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
