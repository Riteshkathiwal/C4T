import express from "express";
import { registerUser, loginUser, refreshToken } from "../controller/controller.js";
import { getProfile } from "../controller/controller.js";
import { verifyToken } from "../middleware/middleware.js";
const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/refresh-token", refreshToken);
router.get("/profile", verifyToken, getProfile);
export default router;