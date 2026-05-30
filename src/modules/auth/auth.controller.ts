import { Request, Response } from "express";
import { registerUser, loginUser } from "@/modules/auth/auth.service";
import { registerSchema } from "./auth.schema";


export const register = async (req: Request, res: Response) => {
    try {
        const { name, email, password, organizationName } = registerSchema.parse(req.body);
        const result = await registerUser({ name, email, password, organizationName });

        res.cookie("token", result.token, {
            httpOnly: true,
            secure: false,
            maxAge: 30 * 24 * 60 * 60 * 1000,
            sameSite: "lax",
        });

        return res.status(201).json({
            message: "User registered successfully",
            user: result.user,
        });
    } catch (error: any) {
        return res.status(500).json({
            message: "User registration failed",
            error: error.message,
        });
    }
}

export const login = async (
    req: Request,
    res: Response
) => {
    try {
        const result = await loginUser(
            req.body.email,
            req.body.password
        );

        res.cookie("token", result.token, {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
        });

        return res.json({
            success: true,
            user: result.user,
        });
    } catch (error: any) {
        return res.status(500).json({
            message: "User login failed",
            error: error.message,
        });
    }
}

export const logout = async (
    req: Request,
    res: Response
) => {
    try {
        res.clearCookie("token");
        return res.status(200).json({
            message: "User logged out successfully",
        });
    } catch (error: any) {
        return res.status(500).json({
            message: "User logout failed",
            error: error.message,
        });
    }
}