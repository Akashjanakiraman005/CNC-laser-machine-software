import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { apiResponse } from "../utils/apiResponse.js";

const DEFAULT_OPERATOR = {
  name: "Akash",
  password: "123",
  role: "admin"
};

const ensureDefaultOperator = async () => {
  const existing = await User.findOne({ name: DEFAULT_OPERATOR.name });
  if (existing) {
    return existing;
  }

  const hashedPassword = await bcrypt.hash(DEFAULT_OPERATOR.password, 10);
  return User.create({
    name: DEFAULT_OPERATOR.name,
    email: "akash@local.cnc",
    password: hashedPassword,
    role: DEFAULT_OPERATOR.role
  });
};

const signToken = (user) => {
  return jwt.sign(
    {
      userId: user._id,
      name: user.name,
      role: user.role
    },
    process.env.JWT_SECRET || "dev-jwt-secret",
    { expiresIn: "7d" }
  );
};

export const register = async (req, res, next) => {
  try {
    await ensureDefaultOperator();
    const { name, password, role, email } = req.body;
    if (!name || !password) {
      return apiResponse(res, 400, null, "name and password are required");
    }

    const exists = await User.findOne({ name });
    if (exists) {
      return apiResponse(res, 409, null, "Username already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email: email || `${name.toLowerCase()}@local.cnc`,
      password: hashedPassword,
      role: role || "operator"
    });

    const token = signToken(user);
    return apiResponse(
      res,
      201,
      {
        token,
        user: {
          id: user._id,
          name: user.name,
          role: user.role,
          email: user.email
        }
      },
      "User registered"
    );
  } catch (error) {
    return next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    await ensureDefaultOperator();
    const { name, password } = req.body;

    if (!name || !password) {
      return apiResponse(res, 400, null, "name and password are required");
    }

    const user = await User.findOne({ name });

    if (!user) {
      return apiResponse(res, 401, null, "Invalid username or password");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return apiResponse(res, 401, null, "Invalid username or password");
    }

    const token = signToken(user);

    return apiResponse(
      res,
      200,
      {
        token,
        user: {
          id: user._id,
          name: user.name,
          role: user.role,
          email: user.email
        }
      },
      "Login successful"
    );
  } catch (error) {
    return next(error);
  }
};
