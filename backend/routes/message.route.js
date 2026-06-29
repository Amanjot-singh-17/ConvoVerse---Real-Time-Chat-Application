import express from "express";
import { sendMessage, getMessage, uploadFile, deleteMessage, deleteMessageForMe } from "../controller/message.controller.js";
import protectRoute from "../middleware/secureRoute.js";

const router = express.Router();

router.get("/:id", protectRoute, getMessage);

// Handle both text and image messages
router.post("/send/:id", 
    protectRoute, 
    (req, res, next) => {
        // Use multer middleware for file upload if content-type is multipart/form-data
        if (req.headers['content-type'] && req.headers['content-type'].includes('multipart/form-data')) {
            uploadFile(req, res, next);
        } else {
            next();
        }
    },
    sendMessage
);

// Route to get messages for a conversation
router.get("/get/:id", protectRoute, getMessage);

// Route to delete a message
router.delete("/:id", protectRoute, deleteMessage);

// Route to delete message for me (hide only for current user)
router.delete("/me/:id", protectRoute, deleteMessageForMe);

export default router;