import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import cors from "cors";
import userRoute from "./routes/user.route.js";
import cookieParser from "cookie-parser";
import messageRoute from "./routes/message.route.js";
import totpRoute from "./routes/totp.route.js";
import emailOTPRoute from "./routes/emailOTP.route.js";
import passwordResetRoute from "./routes/passwordReset.route.js";
import {app,server} from "./socketIO/server.js"


dotenv.config();


app.use(express.json())

// Configure CORS with specific options
const corsOptions = {
    origin: ['http://localhost:4001', 'http://127.0.0.1:4001'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    optionsSuccessStatus: 200 // Some legacy browsers (IE11, various SmartTVs) choke on 204
};

app.use(cors(corsOptions));
app.use(cookieParser());

// Handle preflight requests
app.options('*', cors(corsOptions));


const PORT = process.env.PORT || 5002; // Using 5002 to match .env
const URI=process.env.MONGODB_URI;

try{
    mongoose.connect(URI);
    console.log("database connected");

}catch(error){
    console.log(error);
}
app.use("/api/user",userRoute);
app.use("/api/message",messageRoute);
app.use("/api/totp",totpRoute);
app.use("/api/email-otp",emailOTPRoute);
app.use("/api/password-reset", passwordResetRoute);

server.listen(PORT, () => {
  console.log(`Example app listening on port ${PORT}`)
})
// import express from "express";
// import dotenv from "dotenv";
// import mongoose from "mongoose";
// import cors from "cors";
// import userRoute from "./routes/user.route.js";
// import cookieParser from "cookie-parser";
// import messageRoute from "./routes/message.route.js";
// import { app, server, io } from "./socketIO/server.js";

// dotenv.config();

// app.use(express.json());
// app.use(cors({
//     origin: "http://localhost:3000", // Match frontend port (adjust if different)
//     methods: ["GET", "POST"],
//     credentials: true, // Enable cookies for authentication
// }));
// app.use(cookieParser());

// const PORT = process.env.PORT || 5001;
// const URI = process.env.MONGODB_URI;

// try {
//     mongoose.connect(URI, {
//         useNewUrlParser: true,
//         useUnifiedTopology: true,
//     });
//     console.log("Database connected");
// } catch (error) {
//     console.error("MongoDB connection error:", error);
// }

// app.use("/api/user", userRoute);
// app.use("/api/message", messageRoute);

// // Start the server
// server.listen(PORT, () => {
//     console.log(`Server running on port ${PORT}`);
// });
