import axios from "axios"

const api = await axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true
})

export default api 