import express from "express";
import multer from "multer";
import {getUserProfile, signup, getUserById} from "../controller/user.controller.js";
import {login,logout,completeEmailOTPLogin} from "../controller/user.controller.js";
import { blockUser, unblockUser, getBlockedUsers, getBlockStatus } from "../controller/user.controller.js";
import { changePassword, updateProfilePicture, removeProfilePicture } from "../controller/user.controller.js";
import secureRoute from "../middleware/secureRoute.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });
router.post("/signup",signup);
router.post("/login",login);
router.post("/complete-email-otp-login",completeEmailOTPLogin);
router.post("/logout",logout);
router.get("/getUserProfile",secureRoute,getUserProfile);
router.get("/user/:userId",secureRoute,getUserById);
router.post('/change-password', secureRoute, changePassword);
router.post('/profile-picture', secureRoute, upload.single('image'), updateProfilePicture);
router.delete('/profile-picture', secureRoute, removeProfilePicture);

// Blocking APIs
router.post('/block/:userId', secureRoute, blockUser);
router.post('/unblock/:userId', secureRoute, unblockUser);
router.get('/blocked', secureRoute, getBlockedUsers);
router.get('/block-status/:userId', secureRoute, getBlockStatus);

export default router;