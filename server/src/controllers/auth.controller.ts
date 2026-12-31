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
        const user = await prisma.user.upsert({
            where: {
                firebaseUid,
            },
            update: {
                email,
                name: name || null,
                photoUrl: picture || null
            },
            create: {
                firebaseUid,
                email,
                name: name || null,
                photoUrl: picture || null
            },
        })

        // create firebase session cookie
        const sessionCookie = await adminAuth.createSessionCookie(
            firebaseToken,
            {
                expiresIn: cookieOptions.maxAge!,
            }
        )

        // set httponly cookie
        res.cookie("token", sessionCookie, cookieOptions)

        // send user information
        res.status(200).json({
            success: true,
            message: "Google login successful",
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                photoUrl: user.photoUrl,
                role: user.role,
                tripCoins: user.tripCoins
            }
        })
    } catch (error) {
        console.error("Google authentication error:", error)

        const code = 
            typeof error === "object" &&
            error != null &&
            "code" in error 
                ? String(error.code)
                : "";
        
        // firebase authentication errors
        const invalidTokenCodes = [
            "auth/id-token-expired",
            "auth/id-token-revoked",
            "auth/invalid-id-token",
            "auth/argument-error",
            "auth/user disabled",
        ]

        if(invalidTokenCodes.includes(code)){
            res.status(401).json({
                success: false,
                message: "Invalid or expired firebase token"
            })
            return
        }

        res.status(500).json({
            success: false,
            message: "Google authentication failed"
        })
    }
}


// get current user
export const getCurrentUser = async(
    req: Request & { user?: { id: string } },
    res: Response
): Promise<void> => {
    try {
        // user authentication
        if(!req.user){
            res.status(401).json({
                success: false,
                message: "Unauthorized",
            })
            return
        }

        // fetch user from database
        const user = await prisma.user.findUnique({
            where: {
                id: Number(req.user.id)
            },
            select: {
                id: true,
                name: true,
                email: true,
                photoUrl: true,
                role: true,
                tripCoins: true,
                createdAt: true
            }
        })

        // check whether user exists
        if(!user){
            res.status(404).json({
                success: false, 
                message: "User not found"
            })
            return
        }

        // response
        res.status(200).json({
            success: true,
            user
        })        
    } catch (error) {
        console.error("Get current user error", error)

        res.status(500).json({
            success: false,
            message: "Failed to get current user"
        })
    }
}


// logout
export const logout = async (
    req: Request,
    res: Response
): Promise<void> => {
    // object destructure
    const {maxAge, ...clearCookieOptions} = cookieOptions

    // clear cookie
    res.clearCookie("token", clearCookieOptions)

    // response
    res.status(200).json({
        success: true,
        message: "Logged out successfully"
    })
}