import jwt from "jsonwebtoken";

export const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;

    if (!token) {
      return res.status(401).json({ message: "Missing Bearer token" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "dev-jwt-secret");
    req.user = {
      id: decoded.userId,
      name: decoded.name,
      role: decoded.role
    };

    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid authentication token" });
  }
};
