import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    receiverId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    message: {
        type: String,
        required: function() { 
            return !(this.imageUrl || this.audioUrl || this.videoUrl);
        },
        maxLength: 1000,
        validate: [
            { 
                validator: function(value) { 
                    return this.imageUrl || this.audioUrl || this.videoUrl || (value && value.trim().length > 0);
                },
                message: "Message cannot be empty unless a media file is provided"
            },
        ],
    },
    imageUrl: {
        type: String,
        required: false
    },
    imagePublicId: {
        type: String,
        required: false
    },
    audioUrl: {
        type: String,
        required: false
    },
    audioPublicId: {
        type: String,
        required: false
    },
    videoUrl: {
        type: String,
        required: false
    },
    videoPublicId: {
        type: String,
        required: false
    },
    sentiment: {
        type: Number,
        required: false
    },
    // Track which users have hidden ("deleted for me") this message
    deletedFor: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: undefined,
    }],
    createdAt:{
        type:Date,
        default:Date.now,
    },
},{
    timestamps:true,
});
const Message=mongoose.model("Message",messageSchema);
export default Message;
