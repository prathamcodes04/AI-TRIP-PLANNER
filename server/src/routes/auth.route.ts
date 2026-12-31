import { Router } from "express";
import { googleAuth, getCurrentUser, logout } from "../controllers/auth.controller.js";

const authRouter = Router()

// routes
authRouter.post("/google", googleAuth)
authRouter.get("/me", getCurrentUser)
authRouter.post("/logout", logout)

export default authRouter