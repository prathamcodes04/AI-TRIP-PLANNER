import "dotenv/config"
import express, { type Request, type Response } from "express"
import cors from "cors"
import cookieParser from "cookie-parser";
import { connectDB } from "./config/prisma.js"
import authRouter from "./routes/auth.route.js"

const app = express()

// middlewares
// cors middleware
app.use(cors({
    origin: process.env.CLENT_URL || "http://localhost:5173",
    credentials: true,
})) 

// Global API Rate Limiter
// app.use("/api", apiLimiter);
// // CSRF protection
// app.use("/api", csrfProtection);

// Global Middlewares
app.use(express.json());
app.use(cookieParser());

// port
const PORT = Number(process.env.PORT || 5000)

// health check 
app.get("/health", (req: Request, res: Response) => {
    res.json({message: "Server is running!"})
})

// API Routes
app.use("/api/auth", authRouter)


app.listen(PORT, () => {
    console.log(`Server is running at port http://localhost:${PORT}`)
    connectDB()
})