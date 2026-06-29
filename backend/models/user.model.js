import mongoose from "mongoose"

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        require: true,
    },
    email: {
        type: String,
        require: true,
        unique: true,
        lowercase: true,
    },
    gender: {
        type: String,
        enum: ["male", "female", "other"],
        default: "other",
    },
    blockedUsers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: []
    }],
    password: {
        type: String,
        require: true,
    },
    confirmpassword: {
        type: String,
        require: true,
    },
    profilePicture: {
        type: String,
        default: null,
    },
    // TOTP fields
    totpSecret: {
        type: String,
        default: null,
    },
    totpEnabled: {
        type: Boolean,
        default: false,
    },
    backupCodes: [{
        code: {
            type: String,
            required: true,
        },
        used: {
            type: Boolean,
            default: false,
        }
    }],
    // Email OTP fields
    emailOTP: {
        type: String,
        default: null,
    },
    emailOTPExpiry: {
        type: Date,
        default: null,
    },
    emailOTPEnabled: {
        type: Boolean,
        default: true, // Enable email OTP by default
    },
    // Password reset fields
    passwordResetOTP: {
        type: String,
        default: null,
    },
    passwordResetOTPExpiry: {
        type: Date,
        default: null,
    },
    passwordResetVerifiedUntil: {
        type: Date,
        default: null,
    },
},
    {
        timestamps: true,
    });
const User=mongoose.model("User",userSchema)    
export default User;