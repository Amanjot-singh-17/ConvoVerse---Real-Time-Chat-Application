import Conversation from "../models/conversation.model.js";
import Message from "../models/message.model.js";
import { getReceiverSocketId } from "../socketIO/server.js";
import { io } from "../socketIO/server.js";
import User from "../models/user.model.js";
import { uploadToCloudinary } from "../utils/fileUpload.js";
import { v2 as cloudinary } from 'cloudinary';
import multer from "multer";
import Sentiment from 'sentiment';
import CryptoJS from 'crypto-js';

// Configure multer for file uploads with memory storage
const storage = multer.memoryStorage();

const upload = multer({ 
    storage: storage,
    limits: { 
        fileSize: 100 * 1024 * 1024, // 100MB limit for video files
        files: 1 // Only allow one file per request
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/') || 
            file.mimetype.startsWith('audio/') || 
            file.mimetype.startsWith('video/')) {
            cb(null, true);
        } else {
            // Do not pass an Error here to satisfy TypeScript typings.
            // Instead, flag the request and reject the file.
            // @ts-ignore - extend req with a custom flag in JS runtime
            (req).fileValidationError = 'Only image, audio, and video files are allowed!';
            cb(null, false);
        }
    }
}).single('file'); // Changed field name to 'file' to be more generic

// Middleware for handling file uploads
const uploadFile = (req, res, next) => {
    upload(req, res, function (err) {
        if (err instanceof multer.MulterError) {
            // A Multer error occurred when uploading
            return res.status(400).json({ message: err.message });
        } else if (err) {
            // An unknown error occurred
            return res.status(500).json({ message: err.message });
        }
        // Handle custom validation errors from fileFilter
        // @ts-ignore - read custom flag set at runtime
        if ((req).fileValidationError) {
            // @ts-ignore
            return res.status(400).json({ message: (req).fileValidationError });
        }
        // Everything went fine
        next();
    });
};

// Delete message only for the requesting user (hide from their view)
export const deleteMessageForMe = async (req, res) => {
    try {
        const { id: messageId } = req.params;
        const userId = req.user._id;

        const message = await Message.findById(messageId);
        if (!message) {
            return res.status(404).json({ message: "Message not found" });
        }

        // Ensure the user is a participant of the message
        const isParticipant = [message.senderId, message.receiverId]
            .some((uid) => uid.toString() === userId.toString());
        if (!isParticipant) {
            return res.status(403).json({ message: "Not authorized for this message" });
        }

        // Add user to deletedFor if not already present
        const alreadyDeleted = (message.deletedFor || [])
            .some((uid) => uid.toString() === userId.toString());
        if (!alreadyDeleted) {
            message.deletedFor = [...(message.deletedFor || []), userId];
            await message.save();
        }

        // Optionally notify only the requester client to update UI
        const requesterSocketId = getReceiverSocketId(userId);
        if (requesterSocketId) {
            io.to(requesterSocketId).emit("messageHidden", { messageId });
        }

        return res.status(200).json({ message: "Message hidden for you" });
    } catch (error) {
        console.log("Error in deleteMessageForMe:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};


export const sendMessage = async (req, res) => {
    try {
        console.log('Request body:', req.body);
        console.log('Request file:', req.file);
        
        // Handle file upload if present
        let imageUrl = null;
        let imagePublicId = null;
        let audioUrl = null;
        let audioPublicId = null;
        let videoUrl = null;
        let videoPublicId = null;
        
        if (req.file) {
            try {
                console.log('Uploading file to Cloudinary...');
                const result = await uploadToCloudinary(req.file);
                console.log('Cloudinary upload result:', result);
                
                if (!result || !result.url) {
                    throw new Error('Invalid response from Cloudinary');
                }
                
                if (result.resourceType === 'image') {
                    imageUrl = result.url;
                    imagePublicId = result.publicId;
                } else if (result.resourceType === 'audio') {
                    audioUrl = result.url;
                    audioPublicId = result.publicId;
                } else if (result.resourceType === 'video') {
                    videoUrl = result.url;
                    videoPublicId = result.publicId;
                } else {
                    throw new Error('Unsupported file type');
                }
            } catch (uploadError) {
                console.error('Error uploading file:', uploadError);
                if (req.file) {
                    console.log('File details:', {
                        originalname: req.file.originalname,
                        mimetype: req.file.mimetype,
                        size: req.file.size
                    });
                }
                return res.status(500).json({ 
                    message: 'Error uploading file',
                    error: uploadError.message 
                });
            }
        }
        
        // Get the message from the form data (ciphertext if sent encrypted)
        const message = req.body.message || ''; // ciphertext or plain
        const { id: receiverId } = req.params;
        const senderId = req.user._id;

        // Enforce block rules: if either user has blocked the other, prevent sending
        try {
            const [sender, receiver] = await Promise.all([
                User.findById(senderId).select('blockedUsers'),
                User.findById(receiverId).select('blockedUsers')
            ]);

            if (!receiver) {
                return res.status(404).json({ message: 'Receiver not found' });
            }

            const iBlockedThem = sender?.blockedUsers?.some(id => id.toString() === receiverId.toString());
            const theyBlockedMe = receiver?.blockedUsers?.some(id => id.toString() === senderId.toString());

            if (iBlockedThem || theyBlockedMe) {
                return res.status(403).json({ 
                    message: theyBlockedMe
                        ? 'You cannot send a message because this user has blocked you.'
                        : 'You have blocked this user. Unblock to send a message.'
                });
            }
        } catch (blkErr) {
            console.error('Error checking block status:', blkErr);
            return res.status(500).json({ message: 'Internal server error' });
        }

        // Validate that either message, image, audio, or video is present
        if (!message.trim() && !imageUrl && !audioUrl && !videoUrl) {
            return res.status(400).json({ message: 'Message or media file is required' });
        }

        // Analyze sentiment on decrypted plaintext (do not store plaintext)
        let sentimentScore = 0;
        try {
            if (message && message.trim()) {
                const SECRET_KEY = process.env.ENCRYPTION_SECRET || 'G7v2pX8qZ5sLmT1dQ9cFwRuH3yNjAbKe';
                let plaintext = '';
                try {
                    const bytes = CryptoJS.AES.decrypt(message.trim(), SECRET_KEY);
                    plaintext = bytes.toString(CryptoJS.enc.Utf8);
                } catch (e) {
                    // If decryption fails, fall back to original text
                    plaintext = message.trim();
                }

                const sentiment = new Sentiment();
                const result = sentiment.analyze(plaintext || '');
                sentimentScore = result.score;
            }
        } catch (e) {
            // Keep sentimentScore at 0 on any failure
            sentimentScore = 0;
        }

        const newMessage = new Message({
            senderId,
            receiverId,
            message: message.trim(), // Store ciphertext or plaintext as received
            ...(imageUrl && { imageUrl }), // Only include if exists
            ...(imagePublicId && { imagePublicId }), // Only include if exists
            ...(audioUrl && { audioUrl }), // Only include if exists
            ...(audioPublicId && { audioPublicId }), // Only include if exists
            ...(videoUrl && { videoUrl }), // Only include if exists
            ...(videoPublicId && { videoPublicId }), // Only include if exists
            sentiment: sentimentScore
        });

        await newMessage.save();

        let conversation = await Conversation.findOne({
            participants: { $all: [senderId, receiverId] },
        });

        if (!conversation) {
            conversation = await Conversation.create({
                participants: [senderId, receiverId],
                messages: [newMessage._id],
            });
        } else {
            conversation.messages.push(newMessage._id);
            await conversation.save();
        }

        res.status(201).json({ newMessage });

        const receiverSocketId = getReceiverSocketId(receiverId);
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("newmessage", newMessage);
        }
    } catch (error) {
        console.log("Error in sending message:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

 export const getMessage = async (req, res) => {
    try {
        const { id: chatUser } = req.params;
        const senderId = req.user._id;

        const conversation = await Conversation.findOne({
            participants: { $all: [senderId, chatUser] },
        }).populate({
            path: "messages",
            match: { deletedFor: { $ne: senderId } },
        });

        if (!conversation) {
            return res.status(404).json({ message: "No Conversation found" });
        }
        res.status(200).json({ messages: conversation.messages });
    } catch (error) {
        console.log("Message getting error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

// Export the uploadFile middleware
export { uploadFile };

export const deleteMessage = async (req, res) => {
    try {
        const { id: messageId } = req.params;
        const userId = req.user._id;

        const message = await Message.findById(messageId);

        if (!message) {
            return res.status(404).json({ message: "Message not found" });
        }

        if (message.senderId.toString() !== userId.toString()) {
            return res.status(403).json({ message: "You are not authorized to delete this message" });
        }

        // Optional: Delete from Cloudinary if there's a file
        if (message.imagePublicId) {
            await cloudinary.uploader.destroy(message.imagePublicId);
        }
        if (message.audioPublicId) {
            await cloudinary.uploader.destroy(message.audioPublicId, { resource_type: 'video' });
        }
        if (message.videoPublicId) {
            await cloudinary.uploader.destroy(message.videoPublicId, { resource_type: 'video' });
        }

        await Message.findByIdAndDelete(messageId);

        // Also remove the message from the conversation
        await Conversation.updateOne(
            { messages: messageId },
            { $pull: { messages: messageId } }
        );

        // Emit event to other clients in the room
        const receiverSocketId = getReceiverSocketId(message.receiverId);
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("messageDeleted", { messageId });
        }

        res.status(200).json({ message: "Message deleted successfully" });
    } catch (error) {
        console.log("Error in deleting message:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
