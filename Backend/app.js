require("dotenv").config();
const dns = require("dns");
dns.setServers(["1.1.1.1", "8.8.8.8"]);
const express = require("express");
const momgoose = require("mongoose");
const app = express();

const cookieParser = require("cookie-parser");
const authRoutes = require("./src/routes/authRoutes");
const roadmapRoutes = require("./src/routes/roadmapRoutes");
const streakRoutes = require("./src/routes/streakRoutes");
const profileRoutes = require("./src/routes/profileRoutes");
const cors = require("cors");

app.use(
  cors({
    origin: [
      "https://skill-map-ai-zikx.vercel.app",
      "https://skillmap-ai-2-55uz.onrender.com",
      "http://localhost:5173",
    ],

    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authRoutes);
app.use("/api/roadmaps", roadmapRoutes);
app.use("/api/streak", streakRoutes);
app.use("/api/profile", profileRoutes);
app.get("/", (req, res) => {
  res.send("My srver run on port 5000");
});
const PORT = process.env.PORT;
momgoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("connected successfully");
  })
  .catch((error) => {
    console.log("EORROR", error);
  });
app.listen(PORT, () => {
  console.log("succesfully runnig server");
});
