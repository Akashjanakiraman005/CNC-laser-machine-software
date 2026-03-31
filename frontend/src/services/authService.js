import api from "./api";

export const loginUser = async (name, password) => {
  const response = await api.post("/auth/login", { name, password });
  const payload = response.data?.data;
  localStorage.setItem("authToken", payload.token);
  return payload.user;
};

export const registerUser = async (name, password, email) => {
  const response = await api.post("/auth/register", { name, password, email });
  const payload = response.data?.data;
  localStorage.setItem("authToken", payload.token);
  return payload.user;
};

export const logoutSession = async () => {
  localStorage.removeItem("authToken");
};
