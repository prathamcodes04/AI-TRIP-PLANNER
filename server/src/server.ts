import "dotenv/config"
import express from "express"
import cors from "cors"
import { connectDB } from "./config/prisma.js"

const app = express()

// middlewares
app.use(cors()) 
app.use(express.json())

// port
const PORT = Number(process.env.PORT || 5000)

// check running server
app.get("/", (req, res) => {
    res.json({message: "Server is running!"})
})

app.listen(PORT, () => {
    console.log(`Server is running at port http://localhost:${PORT}`)
    connectDB()
})