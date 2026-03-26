import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE_URL = "https://swdriverapi.onrender.com/api/v1";

// ===== TOKEN =====
const getToken = async () => {
  let token = await AsyncStorage.getItem("token");

  if (!token) {
    throw new Error("No token found");
  }

  if (token.startsWith('"')) {
    token = JSON.parse(token);
  }

  return token;
};

// ===== HANDLE RESPONSE =====
const handleResponse = async (res: Response) => {
  const text = await res.text();

  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = text;
  }

  if (!res.ok) {
    console.log("API ERROR:", data);
    throw new Error(
      data?.message ||
      data?.error ||
      text ||
      "Request failed"
    );
  }

  return data;
};

// ===== BASE FETCH =====
const fetchWithAuth = async (url: string, options: any = {}) => {
  const token = await getToken();

  return fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });
};

// ================= GET STATIONS =================
export const getStations = async () => {
  const res = await fetchWithAuth(`${BASE_URL}/stations`);
  return handleResponse(res);
};

// ================= GET STATIONS MAP =================
export const getStationsMap = async () => {
  const res = await fetchWithAuth(`${BASE_URL}/stations/map`);
  return handleResponse(res);
};

// ================= CREATE STATION =================
export const createStation = async (data: any) => {
  const res = await fetchWithAuth(`${BASE_URL}/stations`, {
    method: "POST",
    body: JSON.stringify(data),
  });

  return handleResponse(res);
};

// ================= UPDATE STATION =================
export const updateStation = async (id: number, data: any) => {
  const res = await fetchWithAuth(`${BASE_URL}/stations/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

  return handleResponse(res);
};

// ================= DELETE STATION =================
export const deleteStation = async (id: number) => {
  const res = await fetchWithAuth(`${BASE_URL}/stations/${id}`, {
    method: "DELETE",
  });

  return handleResponse(res);
};

// ================= CREATE HUB =================
export const createHub = async (stationId: number, data: any) => {
  const res = await fetchWithAuth(
    `${BASE_URL}/stations/${stationId}/hubs`,
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );

  return handleResponse(res);
};