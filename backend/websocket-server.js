import express from "express"
import http from "http"
import { Server } from "socket.io"
import cors from "cors"

const app = express()
app.use(cors())

const server = http.createServer(app)
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
})

// Store active rooms and their participants
const rooms = {}

io.on("connection", (socket) => {
  console.log("User connected:", socket.id)

  // Join a room
  socket.on("join-room", (data) => {
    const { interviewId, userId, userName, role } = data
    console.log(`User ${socket.id} (${userName}, ${role}) joining room ${interviewId}`)

    // Create room if it doesn't exist
    if (!rooms[interviewId]) {
      rooms[interviewId] = []
      console.log(`Created new room: ${interviewId}`)
    }

    // Check if user is already in the room (reconnection case)
    const existingParticipant = rooms[interviewId].find((p) => p.userId === userId)
    if (existingParticipant) {
      console.log(
        `User ${userName} (${userId}) is reconnecting, updating socket ID from ${existingParticipant.socketId} to ${socket.id}`,
      )
      existingParticipant.socketId = socket.id
    } else {
      // Add user to room with additional info
      const participant = {
        socketId: socket.id,
        userId,
        userName,
        role,
      }

      rooms[interviewId].push(participant)
      console.log(`Added user ${userName} to room ${interviewId}, total participants: ${rooms[interviewId].length}`)
    }

    socket.join(interviewId)

    // Send list of existing users to the new participant
    const existingUsers = rooms[interviewId].filter((p) => p.socketId !== socket.id)
    console.log(`Sending ${existingUsers.length} existing users to new participant`)
    socket.emit("all-users", existingUsers)

    // Notify other users in the room about the new participant
    socket.to(interviewId).emit("user-joined", {
      socketId: socket.id,
      userId,
      userName,
      role,
    })

    // Log current room state
    console.log(`Room ${interviewId} now has ${rooms[interviewId].length} participants`)
  })

  // Handle WebRTC signaling - ICE candidates
  socket.on("ice-candidate", (data) => {
    console.log(`Forwarding ICE candidate from ${socket.id} to ${data.to}`)
    io.to(data.to).emit("ice-candidate", {
      from: socket.id,
      candidate: data.candidate,
    })
  })

  // Handle WebRTC signaling - Offers
  socket.on("offer", (data) => {
    console.log(`Forwarding offer from ${socket.id} to ${data.to}`)
    io.to(data.to).emit("offer", {
      from: socket.id,
      offer: data.offer,
    })
  })

  // Handle WebRTC signaling - Answers
  socket.on("answer", (data) => {
    console.log(`Forwarding answer from ${socket.id} to ${data.to}`)
    io.to(data.to).emit("answer", {
      from: socket.id,
      answer: data.answer,
    })
  })

  // Handle screen sharing status updates
  socket.on("screen-share-status", (data) => {
    const { interviewId, userId, userName, isSharing, timestamp } = data
    console.log(
      `User ${userId} (${userName}) ${isSharing ? "started" : "stopped"} screen sharing in room ${interviewId}`,
    )

    // Add socket ID to the data for easier identification
    const shareData = {
      ...data,
      socketId: socket.id,
    }

    // Broadcast to all clients in the room, including the sender
    io.in(interviewId).emit("screen-share-update", shareData)

    // Also send a direct message to each client to ensure delivery
    if (rooms[interviewId]) {
      rooms[interviewId].forEach((participant) => {
        console.log(`Sending direct screen share update to ${participant.userName} (${participant.socketId})`)
        io.to(participant.socketId).emit("screen-share-update", shareData)
      })
    }

    // Log confirmation of broadcast
    console.log(
      `Screen share status broadcast to all users in room ${interviewId}: ${isSharing ? "sharing" : "not sharing"}`,
    )
  })

  // Handle chat messages
  socket.on("chat-message", (data) => {
    const { interviewId } = data
    socket.to(interviewId).emit("chat-message", data)
  })

  // Handle code updates
  socket.on("code-update", (data) => {
    const { interviewId } = data
    socket.to(interviewId).emit("code-update", data)
  })

  // Handle question updates
  socket.on("question-update", (data) => {
    const { interviewId } = data
    socket.to(interviewId).emit("question-update", data)
  })

  // End interview for all participants
  socket.on("end-interview", (interviewId) => {
    console.log(`Ending interview in room ${interviewId} for all participants`)
    socket.to(interviewId).emit("interview-ended")

    // Clean up the room
    delete rooms[interviewId]
  })

  // Leave room
  socket.on("leave-room", (interviewId) => {
    leaveRoom(socket, interviewId)
  })

  // Handle disconnection
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id)

    // Find and leave all rooms the user was in
    Object.keys(rooms).forEach((roomId) => {
      if (rooms[roomId].some((p) => p.socketId === socket.id)) {
        leaveRoom(socket, roomId)
      }
    })
  })
})

function leaveRoom(socket, roomId) {
  if (rooms[roomId]) {
    // Find the participant
    const participant = rooms[roomId].find((p) => p.socketId === socket.id)

    if (participant) {
      console.log(`User ${participant.userName} (${participant.role}) leaving room ${roomId}`)

      // Remove user from room
      rooms[roomId] = rooms[roomId].filter((p) => p.socketId !== socket.id)

      // Notify others that user has left
      socket.to(roomId).emit("user-disconnected", participant)

      // Delete room if empty
      if (rooms[roomId].length === 0) {
        console.log(`Room ${roomId} is now empty, deleting`)
        delete rooms[roomId]
      }
    }
  }

  socket.leave(roomId)
}

// Fix the socket server port to match what the client is using
const PORT = process.env.SOCKET_PORT || 5000
server.listen(PORT, () => {
  console.log(`WebSocket server running on port ${PORT}`)
})

