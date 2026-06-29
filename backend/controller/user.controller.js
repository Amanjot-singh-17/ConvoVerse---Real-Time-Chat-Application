import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import createTokenAndSaveCookie from "../jwt/generateToken.js"
import jwt from "jsonwebtoken";
import { generateSignupEmailOTP } from "./emailOTP.controller.js";
import cloudinary, { uploadBuffer } from "../utils/cloudinary.js";


export const signup = async (req, res) => {
    try {
        const { name, email, password, confirmpassword, gender } = req.body;
        // Normalize email to avoid case/whitespace issues
        const normalizedEmail = (email || "").trim().toLowerCase();
        if (password !== confirmpassword)
            return res.status(400).json({ message: "Passwords do not match" });

        const user = await User.findOne({ email: normalizedEmail });
        if (user) {
            return res.status(400).json({ message: "Email already exists" });
        }
        // hashing the password
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await new User({
            name,
            email: normalizedEmail,
            password: hashedPassword,
            gender: gender || undefined,
        });
        await newUser.save();
        if (newUser) {
            // Send email OTP for verification
            try {
                await generateSignupEmailOTP({ body: { userId: newUser._id } }, res);
                return; // generateSignupEmailOTP will handle the response
            } catch (otpError) {
                console.log('Error sending signup OTP:', otpError);
                // If OTP fails, still allow signup but without email verification
                createTokenAndSaveCookie(newUser._id, res);
                res.status(201).json({
                    message: "User registered successfully, but email verification failed", 
                    user: {
                        _id: newUser._id,
                        name: newUser.name,
                        email: newUser.email,
                        gender: newUser.gender,
                        profilePicture: newUser.profilePicture || null,
                    },
                });
            }
        }
    } catch (error) {
        // Handle duplicate key error in case of race conditions
        if (error && error.code === 11000 && error.keyPattern && error.keyPattern.email) {
            return res.status(400).json({ message: "Email already exists" });
        }
        console.log(error);
        res.status(500).json({ message: "server error" });
    }
};

// Remove profile picture and revert to initials
export const removeProfilePicture = async (req, res) => {
    try {
        const userId = req.user._id.toString();
        // Try to delete from Cloudinary (ignore if not found)
        try {
            await cloudinary.uploader.destroy(`convoverse/profile_pictures/${userId}`);
        } catch (e) {
            // non-fatal
        }
        const user = await User.findByIdAndUpdate(
            userId,
            { profilePicture: null },
            { new: true }
        ).select('-password');

        return res.status(200).json({
            message: 'Profile picture removed',
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                gender: user.gender,
                profilePicture: null,
            },
        });
    } catch (error) {
        console.error('Error removing profile picture:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};

// Upload or update profile picture
export const updateProfilePicture = async (req, res) => {
    try {
        const userId = req.user._id;
        if (!req.file || !req.file.buffer) {
            return res.status(400).json({ message: 'Image file is required' });
        }

        // Upload buffer to Cloudinary
        const result = await uploadBuffer(req.file.buffer, {
            folder: 'convoverse/profile_pictures',
            public_id: userId.toString(),
            overwrite: true,
            resource_type: 'image',
            transformation: [{ width: 512, height: 512, crop: 'fill', gravity: 'face' }],
        });

        const user = await User.findByIdAndUpdate(
            userId,
            { profilePicture: result.secure_url },
            { new: true }
        ).select('-password');

        return res.status(200).json({
            message: 'Profile picture updated',
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                gender: user.gender,
                profilePicture: user.profilePicture || null,
            },
        });
    } catch (error) {
        console.error('Error updating profile picture:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const login = async (req, res) => {
    const { email, password } = req.body;
    const normalizedEmail = (email || "").trim().toLowerCase();

    try {
        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(404).json({ message: "invalid user or password " });
        }
        const ismatch = await bcrypt.compare(password, user.password);
        if (!ismatch) {
            return res.status(404).json({ message: "invalid user or password " });
        }

        // Check if email OTP is enabled for this user
        if (user.emailOTPEnabled) {
            // Don't create token yet, return user ID for email OTP verification
            return res.status(200).json({
                message: "Email OTP verification required",
                requiresEmailOTP: true,
                userId: user._id,
            });
        }

        // If no email OTP, proceed with normal login
        createTokenAndSaveCookie(user._id, res);
        res.status(201).json({
            message: " user logged in successfully", user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                gender: user.gender,
                profilePicture: user.profilePicture || null,
            },
        });
    }
    catch (error) {
        console.log(error);
        res.status(500).json({ message: "server error" });
    }
};

// Complete login after email OTP verification
export const completeEmailOTPLogin = async (req, res) => {
    const { userId } = req.body;

    try {
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Create token and complete login
        createTokenAndSaveCookie(user._id, res);
        res.status(201).json({
            message: "User logged in successfully", 
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                gender: user.gender,
                profilePicture: user.profilePicture || null,
            },
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error" });
    }
};

export const logout = async (req, res) => {
    try {
        res.clearCookie('jwt');
        res.status(200).json({ message: "user logged out successfully" })
    }
    catch (error) {
        console.log(error);
        res.status(500).json({ meassage: "server error " });
    }
};


// export const getUserProfile = async (req, res) => {
//     try {
//         const loggedInUser=req.user._id;
//         const filteredUsers = await User.find({_id:{$ne: loggedInUser}}).select("-password");
//         res.status(201).json({ filteredUsers });
//     } catch (error) {
//         console.log("Error in all User controller"+ error);
//         res.status(500).json({ message: "server error" });
//     }
// }
export const getUserProfile = async (req, res) => {
    try {
      const loggedInUser = req.user._id;
      const filteredUsers = await User.find({ _id: { $ne: loggedInUser } }).select("-password");
      res.status(200).json({ filteredUsers });
    } catch (error) {
      console.log("Error in all User controller:", error);
      res.status(500).json({ message: "Server error" });
    }
  };

// Get user by ID
export const getUserById = async (req, res) => {
    try {
        const { userId } = req.params;
        const user = await User.findById(userId).select("-password");
        
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json({ 
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                gender: user.gender,
                profilePicture: user.profilePicture || null,
            }
        });
    } catch (error) {
        console.error("Error fetching user by ID:", error);
        res.status(500).json({ message: "Server error" });
    }
};

export const blockUser = async (req, res) => {
    try {
        const { userId } = req.params;
        const currentUser = await User.findById(req.user._id);
        
        if (!currentUser) {
            return res.status(404).json({ message: "User not found" });
        }

        // Check if user is trying to block themselves
        if (userId === req.user._id.toString()) {
            return res.status(400).json({ message: "Cannot block yourself" });
        }

        // Check if user is already blocked
        if (currentUser.blockedUsers.includes(userId)) {
            return res.status(400).json({ message: "User already blocked" });
        }

        // Add user to blocked list
        currentUser.blockedUsers.push(userId);
        await currentUser.save();
        
        res.status(200).json({ 
            message: "User blocked successfully",
            blockedUsers: currentUser.blockedUsers
        });
    } catch (error) {
        console.error("Error blocking user:", error);
        res.status(500).json({ message: "Server error" });
    }
};

export const unblockUser = async (req, res) => {
    try {
        const { userId } = req.params;
        const currentUser = await User.findById(req.user._id);
        
        if (!currentUser) {
            return res.status(404).json({ message: "User not found" });
        }

        // Check if user is not blocked
        if (!currentUser.blockedUsers.includes(userId)) {
            return res.status(400).json({ message: "User is not blocked" });
        }

        // Remove user from blocked list
        currentUser.blockedUsers = currentUser.blockedUsers.filter(
            id => id.toString() !== userId
        );
        await currentUser.save();
        
        res.status(200).json({ 
            message: "User unblocked successfully",
            blockedUsers: currentUser.blockedUsers
        });
    } catch (error) {
        console.error("Error unblocking user:", error);
        res.status(500).json({ message: "Server error" });
    }
};

export const getBlockedUsers = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('blockedUsers');
        
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json({ 
            blockedUsers: user.blockedUsers || []
        });
    } catch (error) {
        console.error("Error fetching blocked users:", error);
        res.status(500).json({ message: "Server error" });
    }
};

export const getBlockStatus = async (req, res) => {
    try {
        const { userId } = req.params; // target user
        const meId = req.user._id;

        if (userId === meId.toString()) {
            return res.status(200).json({
                iBlockedThem: false,
                theyBlockedMe: false,
            });
        }

        const [me, them] = await Promise.all([
            User.findById(meId).select('blockedUsers'),
            User.findById(userId).select('blockedUsers'),
        ]);

        if (!them) {
            return res.status(404).json({ message: 'User not found' });
        }

        const iBlockedThem = me?.blockedUsers?.some(id => id.toString() === userId.toString()) || false;
        const theyBlockedMe = them?.blockedUsers?.some(id => id.toString() === meId.toString()) || false;

        res.status(200).json({ iBlockedThem, theyBlockedMe });
    } catch (error) {
        console.error('Error getting block status:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
  






// Change password for logged-in user
export const changePassword = async (req, res) => {
    try {
        const userId = req.user._id;
        const { currentPassword, newPassword, confirmPassword } = req.body;

        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({ message: 'All fields are required' });
        }
        if (newPassword !== confirmPassword) {
            return res.status(400).json({ message: 'Passwords do not match' });
        }
        if (newPassword.length < 6) {
            return res.status(400).json({ message: 'New password must be at least 6 characters' });
        }

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Current password is incorrect' });
        }

        const hashed = await bcrypt.hash(newPassword, 10);
        user.password = hashed;
        await user.save();

        return res.status(200).json({ message: 'Password changed successfully' });
    } catch (error) {
        console.error('Error changing password:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

