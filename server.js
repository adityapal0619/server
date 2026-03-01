import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import authroutes from './routes/authRoutes.js'
import resumeRoutes from "./routes/resumeRoutes.js";


dotenv.config();

connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/auth',authroutes)
app.use("/api/resume", resumeRoutes);


app.get("/", (req, res) => {
  res.send("24h Job Finder Backend Running 🚀");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});