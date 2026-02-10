import apiClient from "./apiClient";

export const fetchUsers = async () => {
  const response = await apiClient.get("/api/users");
  return response.data;
};

export const createUser = async (payload) => {
  const response = await apiClient.post("/api/users", payload);
  return response.data;
};

export const updateUser = async (id, payload) => {
  const response = await apiClient.post("/api/users", {
    ...payload,
    id,
  });
  return response.data;
};
