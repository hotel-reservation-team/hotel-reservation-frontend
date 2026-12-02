import axios from "axios";

const api=axios.create({
  baseURL: "https://hotel-room-reservation-system-laravel.onrender.com/api", // Replace with your API base URL
  headers:{
    Accept:'application/json',
    "Content-Type": "application/json",
  }
});
export default api;