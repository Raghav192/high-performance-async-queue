import axios from "axios";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: apiBaseUrl,
});

export async function submitTaskFile(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post("/api/tasks/submit", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
}

export async function fetchTaskStatus(taskId) {
  const response = await api.get(`/api/tasks/status/${taskId}`);
  return response.data;
}
