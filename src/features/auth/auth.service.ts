import { AppError } from "../../errors/app-error"
import { prisma } from "../../lib/prisma";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { RegisterType, LoginType } from "./auth.schema";
import { env } from "../../config/env"

// Register
export async function register(data: RegisterType) {
  const { name, email, password } = data;

  const existingUser = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (existingUser) {
    throw new AppError(409, {
      general: ["Email already exists"]
    });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
    },
  });
}

// Login
export async function login(data: LoginType) {
  const { email, password } = data;

  const user = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (!user) {
    throw new AppError(401, {
      general: ["Invalid credentials"]
    });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new AppError(401, {
      general: ["Invalid credentials"]
    });
  }
    
  const token = jwt.sign(
    { userId: user.id }, 
    env.JWT_SECRET, 
    { expiresIn: "1h", }
  );
    
  return { token }
}

// View account
export async function getCurrentUser(userId: number) {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      name: true,
      email: true,
      timezone: true,
    },
  });

  if (!user) {
    throw new AppError(404, {
      general: ["User not found"]
    });
  }

  return user;
}