// import axios from "axios";

// const api = axios.create({
//   baseURL: "http://localhost:8080/api/v1",
//   headers: {
//     "Content-Type": "application/json",
//   },
// });

// // Automatically attach JWT token to every request if logged in
// api.interceptors.request.use((config) => {
//   const token = localStorage.getItem("opstick_token");
//   if (token) {
//     config.headers.Authorization = `Bearer ${token}`;
//   }
//   return config;
// });

// export default api;



// commented one was for local development, the uncommented one is for production, using the VITE_API_BASE_URL environment variable.



import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("opstick_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;