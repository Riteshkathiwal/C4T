import jwt from "jsonwebtoken";
import { errorResponse } from "../utils/response.js";

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return errorResponse(res, 401, "Token Required");
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("decode..", decoded);
    req.user = decoded; 
    next();

  } catch (err) {
    console.log("JWT Error:", err.message); 
    return errorResponse(res, 403, err.message); 
  }
};