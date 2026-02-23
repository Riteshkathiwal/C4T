import bcrypt from "bcryptjs";
import User from "../model/model.js";
import { successResponse, errorResponse } from "../utils/response.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken
} from "../utils/token.js";

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const userExist = await User.findOne({ email }).select("-password");
    if (userExist) return errorResponse(res, 400, "User already exists")

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword
    });

    return successResponse(res, 201, "Registered Successfully", user);
  } catch (err) {
    return errorResponse(res, 500, "Server Error");
  }
};



export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    console.log("Dddddddddd", user);

    if (!user) return errorResponse(res, 400, "Invalid Credentials");

    const match = await bcrypt.compare(password, user.password);
    if (!match) return errorResponse(res, 400, "Invalid Credentials");

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);
    console.log("starting user..", user);
    user.refreshToken = refreshToken;
    console.log("after user..", user);
    await user.save();

    const userResponse = user.toObject();
    delete userResponse.password;

    return successResponse(res, 200, "Login Successful", {
      accessToken,
      user: userResponse
    });

  } catch (err) {
    return errorResponse(res, 500, "server error");
  }
};



export const refreshToken = async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) return errorResponse(res, 401, "Token Required");

    const decoded = verifyRefreshToken(token);
    // console.log("decoded id", decoded.id);

    const user = await User.findById(decoded.id);
        // console.log("Token in DbbbbB:", user?.refreshToken);

    if (!user || user.refreshToken !== token)
      return errorResponse(res, 403, "Invalid Token");

    const newAccessToken = generateAccessToken(user._id);

    return successResponse(res, 200, "new token Generated", {
      accessToken: newAccessToken
    });

  } catch (err) {
        console.log("Refresh Error:", err.message);

    return errorResponse(res, 403, "token expired");
  }
};



export const getProfile = async (req, res) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return errorResponse(res, 401, "User not authenticated");
    }
    
    const user = await User.findById(userId).select("-password");
    
    if (!user) {
      return errorResponse(res, 404, "User not found");
    }

    return successResponse(res, 200, "Profile Data", {
      user: user
    });
  } catch (err) {
    return errorResponse(res, 500, "Server Error");
  }
};