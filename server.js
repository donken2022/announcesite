const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const mongoose = require('mongoose');
const cors = require('cors');
const Message = require('./models/Message');

const app = express();
const server = http.createServer(app);

// 1. Setup Socket.io with CORS (Cross-Origin Resource Sharing)
const io = new Server(server, {
  cors: {
    origin: "*", // Allow connections from anywhere (for development)
    methods: ["GET", "POST"]
  }
});

app.use(express.static('public')); // Serve the frontend files

// 2. Connect to MongoDB
// REPLACE with your actual connection string (e.g., mongodb://localhost:27017/chatapp)

const uri = 'mongodb+srv://doonkeen25_db_user:<nh1QnUJK41OSGwPj>@cluster0.qcs2i2l.mongodb.net/?appName=Cluster0';

mongoose.connect(mongoURI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.log(err));

// 3. Socket.io Logic
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // Load previous messages from MongoDB and send to the user who just joined
  Message.find().sort({ timestamp: 1 }).limit(50).then(messages => {
    socket.emit('loadMessages', messages);
  });

  // Listen for a new chat message
  socket.on('chatMessage', async (data) => {
    // Save to Database
    const newMessage = new Message({ user: data.user, text: data.text });
    await newMessage.save();

    // Broadcast the message to ALL connected users
    io.emit('message', newMessage);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));