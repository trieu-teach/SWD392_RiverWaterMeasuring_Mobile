import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE_URL = "https://swdriverapi.onrender.com/api/v1/parameters";

/* ================= TOKEN ================= */

const getToken = async () => {
  try {
    let token = await AsyncStorage.getItem("token");

    if (!token) return null;

    if (token.startsWith('"')) {
      token = JSON.parse(token);
    }

    return token;
  } catch {
    return null;
  }
};

/* ================= FETCH ================= */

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

/* ================= HANDLE RESPONSE (RIÊNG) ================= */

const handleResponse = async (res: Response) => {
  let data: any = null;

  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    console.log("❌ PARAM API ERROR:", data);
    throw new Error(data?.message || "API error");
  }

  // ✅ unwrap mềm hơn alertApi (tránh đụng nhau)
  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.data)) return data.data;

  return data?.data ?? [];
};

/* ================= API ================= */

// ===== GET ALL PARAMETERS =====
export const getParameterss = async () => {
  const res = await fetchWithAuth(BASE_URL);
  const data = await handleResponse(res);

  console.log("PARAMETERS:", data);

  return data;
};

// ===== CREATE =====
export const createParameter = async (payload: any) => {
  const res = await fetchWithAuth(BASE_URL, {
    method: "POST",
    body: JSON.stringify(payload),
  });

  return handleResponse(res);
};

// ===== UPDATE =====
export const updateParameter = async (id: string, payload: any) => {
  const res = await fetchWithAuth(`${BASE_URL}/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

  return handleResponse(res);
};

// ===== DELETE =====
export const deleteParameter = async (id: string) => {
  const res = await fetchWithAuth(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });

  return handleResponse(res);
};