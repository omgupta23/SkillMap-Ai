
import api from "./api";

interface SignupData {
  name: string;
  email: string;
  password: string;
}

interface LoginData {
  email: string;
  password: string;
}

interface AuthResponse {
  success: boolean;
  message?: string;
  user?: {
    id: string;
    name: string;
    email: string;
  };
}

// Signup
export const signupUser = async (data: SignupData) => {
  const response = await api.post<AuthResponse>(
    "/auth/signup",
    data
  );

  return response.data;
};

// Login
export const loginUser = async (data: LoginData) => {
  const response = await api.post<AuthResponse>(
    "/auth/login",
    data
  );

  return response.data;
};

// Logout
export const logoutUser = async () => {
  const response = await api.post<AuthResponse>(
    "/auth/logout"
  );

  return response.data;
};

// Get current user
export const getCurrentUser = async () => {
  const response = await api.get<AuthResponse>(
    "/auth/me"
  );

  return response.data;
};
