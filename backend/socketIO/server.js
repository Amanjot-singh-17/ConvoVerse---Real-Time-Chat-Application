// import {Server} from "socket.io";
// import http from "http";
// import express from "express";

// const app=express();
// const server=http.createServer(app);
// const io=new Server(server,{
//     cors:{
//         origin:"http://localhost:4001",
//         methods:["GET","POST"]
//     }
// }); 

// //real time message
// export const getReceiverSocketId=(receiverId)=>{
//     return users[receiverId];
// }



// const users={};
// io.on("connection",(socket)=>{
//     console.log("new client connected",socket.id);
//     const userId=socket.handshake.query.userId;
//     if(userId){
// users[userId]=socket._id;
// console.log("hello",users)

//     }
//     io.emit("getOnline",Object.keys(users))

//     socket.on("disconnect",()=>{
//         console.log("client disconnected",socket.id);
//         delete users[userId];
//         io.emit("getOffline",Object.keys(users))
//     })
// })
// export {app,io,server};

// import { Server } from "socket.io";
// import http from "http";
// import express from "express";
// import Message from "../models/message.model.js"; // Your Mongoose message model


// const app = express();
// const server = http.createServer(app);
// const io = new Server(server, {
//   cors: {
//     origin: "http://localhost:4001", // Frontend port
//     methods: ["GET", "POST"]
//   }
// });

// const users = {};

// export const getReceiverSocketId = (receiverId) => {
//   return users[receiverId];
// };


// io.on("connection", (socket) => {
//     console.log("New client connected", socket.id);
//     const userId = socket.handshake.query.userId;
//     if (userId) {
//       users[userId] = socket.id;
//       console.log("Users map:", users);  // Check the users map
//     } else {
//       console.log("No userId found in connection request");
//     }
  
//     io.emit("getOnline", Object.keys(users));
//     socket.on("sendMessage", async (data) => {
//       try {
//         const { senderId, receiverId, message } = data;
  
//         const newMessage = new Message({
//           senderId,
//           receiverId,
//           message,
//         });
//         console.log("Trying to send message to socketId:", receiverSocketId);
// console.log("Message content:", newMessage);
  
//         await newMessage.save();
  
//         const receiverSocketId = getReceiverSocketId(receiverId);
//         if (receiverSocketId) {
//           console.log(`Emitting receiveMessage to ${receiverSocketId}`);
//           io.to(receiverSocketId).emit("receiveMessage", newMessage); // Emit to receiver
//         } else {
//           console.log("Receiver is not connected.");
//         }
  
//         io.to(users[senderId]).emit("messageSent", newMessage);
//       } catch (error) {
//         console.error("Error sending message:", error);
//       }
//     });
  

//     socket.on("disconnect", () => {
//       console.log("Client disconnected", socket.id);
//       delete users[userId];
//       io.emit("getOffline", Object.keys(users));
//     });
//   });
  


// export { app, io, server };




// io.on("connection", (socket) => {
//   console.log("New client connected", socket.id);

//   const userId = socket.handshake.query.userId;
//   if (userId) {
//     users[userId] = socket.id;
//     console.log("Users map:", users);
//   }

//   io.emit("getOnline", Object.keys(users));

//   socket.on("sendMessage", async (data) => {
//     try {
//       const { senderId, receiverId, message } = data;

//       const newMessage = new Message({
//         senderId,
//         receiverId,
//         message, // Encrypted or plain text
//       });

//       await newMessage.save();

//       const receiverSocketId = getReceiverSocketId(receiverId);
//       if (receiverSocketId) {
//         io.to(receiverSocketId).emit("receiveMessage", newMessage); // Emit directly to receiver
//       }

//       // Optionally emit to sender too
//       io.to(users[senderId]).emit("messageSent", newMessage);
//     } catch (error) {
//       console.error("Error sending message:", error);
//     }
//   });

//   socket.on("disconnect", () => {
//     console.log("Client disconnected", socket.id);
//     delete users[userId];
//     io.emit("getOffline", Object.keys(users));
//   });

// socket.on("sendMessage", async (data) => {
//   try {
//     const { senderId, receiverId, message } = data;

//     const newMessage = new Message({
//       senderId,
//       receiverId,
//       message,
//     });

//     await newMessage.save();

//     const receiverSocketId = getReceiverSocketId(receiverId); // ✅ define this FIRST

//     console.log("Trying to send message to socketId:", receiverSocketId);
//     console.log("Message content:", newMessage);

//     if (receiverSocketId) {
//       console.log(`✅ Emitting receiveMessage to ${receiverSocketId}`);
//       io.to(receiverSocketId).emit("receiveMessage", newMessage); // 🔥 Message goes here
//     } else {
//       console.log("❌ Receiver is not connected.");
//     }

//     // Optionally notify sender
//     io.to(users[senderId]).emit("messageSent", newMessage);

//   } catch (error) {
//     console.error("❗ Error sending message:", error);
//   }
// });

import express from "express";
import http from "http";
import { Server } from "socket.io";
import Message from "../models/message.model.js"; // Make sure path is correct

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:4001", // Update this to your frontend port
    methods: ["GET", "POST"],
  },
});

// Keeps track of connected users: { userId: socketId }
const users = {};

// Utility function to get a user's socket ID
export const getReceiverSocketId = (receiverId) => users[receiverId];

// Handle connection
io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;

  if (userId) {
    users[userId] = socket.id;
    console.log(`✅ User ${userId} connected as ${socket.id}`);
  } else {
    console.warn("⚠️ No userId provided in socket handshake query.");
  }

  // Notify all clients about current online users
  io.emit("getOnline", Object.keys(users));

  // Handle incoming message
  socket.on("sendMessage", async (data) => {
    try {
      const { senderId, receiverId, message } = data;

      const newMessage = new Message({ senderId, receiverId, message });
      await newMessage.save();

      const receiverSocketId = getReceiverSocketId(receiverId);
      console.log("📨 Message saved:", newMessage);

      if (receiverSocketId) {
        console.log(`📬 Delivering message to receiver (${receiverId}) via socket ${receiverSocketId}`);
        io.to(receiverSocketId).emit("receiveMessage", newMessage);
      } else {
        console.log(`🕵️‍♂️ Receiver ${receiverId} is not connected. No socket ID found.`);
      }

      // Optionally confirm to sender
      io.to(users[senderId]).emit("messageSent", newMessage);

    } catch (err) {
      console.error("❌ Error handling sendMessage:", err);
    }
  });

  // Handle disconnection
  socket.on("disconnect", () => {
    console.log(`❌ Disconnected socket: ${socket.id}`);
    
    // Remove user from map
    for (const [uid, sid] of Object.entries(users)) {
      if (sid === socket.id) {
        delete users[uid];
        break;
      }
    }

    // Notify others
    io.emit("getOffline", Object.keys(users));
  });
});

export { app, server, io };
