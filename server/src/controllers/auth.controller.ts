import { Request, Response, CookieOptions } from "express";
import { adminAuth } from "../config/firebase.js";
import { prisma } from "../config/prisma.js";

// cookie configuration
const cookieOptions: CookieOptions = {
    httpOnly: true,
    secure: process.env.SECURE === "true",
    sameSite: process.env.SAME_SITE === "none"
        ? "none"
        : process.env.SAME_SITE === "lax"
            ? "lax"
            : "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: "/"
}

// GoogleAuthBody Interface
interface GoogleAuthBody{
    firebaseToken: string;
}

// register user


// login user
export const googleAuth = async(
    req: Request<{}, {}, GoogleAuthBody>,
    res: Response
): Promise<void> => {
    try {
        const {firebaseToken} = req.body

        if(!firebaseToken || typeof firebaseToken !== "string"){
            res.status(400).json({
                success: false,
                message: "Firebase token is required"
            })
            return
        }

        // verify firebase id token
        const decodedToken = await adminAuth.verifyIdToken(
            firebaseToken,
            true
        )

        // destructure
        const {
            uid: firebaseUid,
            email, 
            name,
            picture,
            email_verified
        } = decodedToken

        if(!email || !email_verified){
            res.status(400).json({
                success: false,
                message: "Verified email is required"
            })
            return 
        }

        // allow only google authentication
        if(decodedToken.firebase.sign_in_provider !== "google.com"){
            res.status(403).json({
                success: false,
                message: "Only google authentication is allowed"
            })
            return 
        }

        // require recent authentication
        const currentTime = Math.floor(Date.now() / 1000)
        if(currentTime - decodedToken.auth_time > 5 * 60){
            res.status(401).json({
                sucess: false,
                message: "Please sign in again"
            })
            return
        }

        // find or create user
        

    } catch (error) {
        
    }
}


// get current user