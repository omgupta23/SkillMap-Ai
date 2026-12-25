import axios from "axios";

const api = axios.create({
  baseURL: "https://skillmap-ai-2-55uz.onrender.com/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
