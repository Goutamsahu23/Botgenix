import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "@/config";
import { prisma } from "@/config/database";

export const authenticate=async(req:Request,res:Response,next:NextFunction)=>{
    try{
        const token=req.cookies.token;
        if(!token){
            return res.status(401).json({
                message: "Unauthorized",
            });
        }

        const decoded=jwt.verify(token,env.JWT_SECRET) as { id: string };

        const user=await prisma.user.findUnique({
            where: {
                id: decoded.id,
            },
        });

        if(!user){
            return res.status(401).json({
                message: "Unauthorized",
            });
        }

        req.user=user;
        next();
    }catch(error:any){
        return res.status(500).json({
            message: "Internal server error",
            error: error.message,
        });
    }
}