import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { AppError } from "../../utils/AppError.js";
import { User, type IUser, type SafeUser } from "./auth.model.js";

const SALT_ROUNDS = 10;
const TOKEN_EXPIRES_IN = "7d";

export interface RegisterInput {
    name: string;
    email: string;
    password: string;
}

export interface LoginInput {
    email: string;
    password: string;
}

export interface AuthResult {
    user: SafeUser;
    token: string;
}

function toSafeUser(user: IUser): SafeUser {
    return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        dailyGoals: {
            waterCups: user.dailyGoals.waterCups,
            sleepHours: user.dailyGoals.sleepHours,
            moveMinutes: user.dailyGoals.moveMinutes,
            readingPages: user.dailyGoals.readingPages,
        },
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
    };
}

function signAuthToken(userId: string): string {
    return jwt.sign({ sub: userId }, env.JWT_SECRET, {
        expiresIn: TOKEN_EXPIRES_IN,
    });
}

export async function registerUser(input: RegisterInput): Promise<AuthResult> {
    const normalizedEmail = input.email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });

    if (existing) {
        throw new AppError("An account with this email already exists", 409);
    }

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

    const user = await User.create({
        name: input.name.trim(),
        email: normalizedEmail,
        passwordHash,
    });

    const token = signAuthToken(user._id.toString());
    return { user: toSafeUser(user), token };
}

export async function loginUser(input: LoginInput): Promise<AuthResult> {
    const normalizedEmail = input.email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail }).select("+passwordHash");

    if (!user) {
        throw new AppError("Invalid email or password", 401);
    }

    const isMatch = await bcrypt.compare(input.password, user.passwordHash);
    if (!isMatch) {
        throw new AppError("Invalid email or password", 401);
    }

    const token = signAuthToken(user._id.toString());
    return { user: toSafeUser(user), token };
}

export async function getUserById(userId: string): Promise<SafeUser> {
    const user = await User.findById(userId);
    if (!user) {
        throw new AppError("User not found", 404);
    }
    return toSafeUser(user);
}
