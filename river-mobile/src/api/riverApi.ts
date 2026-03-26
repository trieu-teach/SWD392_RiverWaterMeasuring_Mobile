import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE_URL = "https://swdriverapi.onrender.com/api/v1";

/* ================= TOKEN ================= */

const getToken = async () => {
  try {
    let token = await AsyncStorage.getItem("token");

    if (!token) return null;

    // fix trường hợp bị stringify
    if (token.startsWith('"')) {
      token = JSON.parse(token);
    }

    return token;
  } catch {
    return null;
  }
};

/* ================= FETCH WITH AUTH ================= */

const fetchWithAuth = async (url: string, options: any = {}) => {
  const token = await getToken();

  return fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
};

/* ================= HANDLE RESPONSE (GIỐNG AXIOS) ================= */

const handleResponse = async (res: Response) => {
  let data: any = null;

  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    console.log("API ERROR:", data);
    throw new Error(data?.message || "Request failed");
  }

  // unwrap giống axios
  if (data?.data) return data.data;

  return data;
};

/* ================= TYPES ================= */

export interface River {
  riverId: number;
  name: string;
  latitude?: number;
  longitude?: number;
  riverType?: string;
}

export interface RiverDetail {
  riverId: number;
  name: string;

  // ✅ THÊM CÁI NÀY (FIX LỖI)
  currentStatus?: {
    parameterCode: string;
    averageValue: number;
    unit?: string;
    parameterName?: string;
  }[];

  level?: number;
  temperature?: number;
  ph?: number;
  turbidity?: number;
  flow?: number;
}

export interface StationMap {
  stationId: number;
  stationName: string;
  latitude: number | null;
  longitude: number | null;
  riverId: number;
  riverName: string;
  waterLevel: number | null;
  waterLevelStatus: string | null;
  latestValues?: any;
}

/* ================= API ================= */

// ===== GET RIVERS =====
export const getRivers = async (): Promise<River[]> => {
  try {
    const res = await fetchWithAuth(`${BASE_URL}/rivers`);
    const data = await handleResponse(res);

    console.log("RIVERS:", data);

    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.log("GET RIVERS ERROR:", err);
    return [];
  }
};

export const getRiverDetail = async (
  id: number
): Promise<RiverDetail | null> => {
  try {
    const res = await fetchWithAuth(
      `${BASE_URL}/rivers/${id}/detail`
    );

    const data = await handleResponse(res);

    console.log("RIVER DETAIL:", data);

    return data;
  } catch (err) {
    console.log("GET RIVER DETAIL ERROR:", err);
    return null;
  }
};

// ===== GET STATIONS MAP =====
export const getStationsMap = async (): Promise<StationMap[]> => {
  try {
    const res = await fetchWithAuth(`${BASE_URL}/stations/map`);
    const data = await handleResponse(res);

    console.log("STATIONS MAP:", data);

    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.log("GET STATIONS MAP ERROR:", err);
    return [];
  }
};