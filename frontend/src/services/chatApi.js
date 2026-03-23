import axios from "axios";

const apiClient = axios.create({
  baseURL: "http://localhost:5000/api",
  timeout: 30000
});

export const getMapCommand = async (message) => {
  const { data } = await apiClient.post("/chat/command", { message });
  return data.command;
};
