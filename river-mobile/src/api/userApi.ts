const BASE_URL = "https://swdriverapi.onrender.com/api/v1";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface UserProfile {
  email: string;
  fullName: string;
  role: string;
  createdAt?: string;
}

// ===== HANDLE RESPONSE =====
const handleResponse = async (res: Response) => {
  if (!res.ok) {
    const text = await res.text();
    console.log("API ERROR:", text);
    throw new Error(text || "Request failed");
  }
  return res.json();
};

// GET PROFILE
export const getMyProfile = async (): Promise<UserProfile> => {
  const token = await AsyncStorage.getItem("token");

  if (!token) throw new Error("No token");

  const res = await fetch(`${BASE_URL}/users/me`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  return handleResponse(res);
};

// UPDATE PROFILE
export const updateMyProfile = async (
  data: { fullName: string }
): Promise<UserProfile> => {
  const token = await AsyncStorage.getItem("token");

  if (!token) throw new Error("No token");

  const res = await fetch(`${BASE_URL}/users/me`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  return handleResponse(res);
};