import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE_URL = "https://swdriverapi.onrender.com/api/v1";

// ===== TYPES =====
export interface AlertSetting {
  settingId?: number;
  parameterCode: string;

  ruleType?: string;
  minValue?: number;
  maxValue?: number;

  duration?: number;
  trendCount?: number;

  scopeType?: string;
  scopeId?: number;

  isActive: boolean;
  severity?: string;
}

// ===== TOKEN =====
const getToken = async () => {
  let token = await AsyncStorage.getItem("token");

  if (!token) throw new Error("No token");

  try {
    if (token.startsWith('"')) {
      token = JSON.parse(token);
    }
  } catch {}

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
    console.log("❌ API ERROR:", data);
    throw new Error(
      data?.message ||
        data?.error ||
        text ||
        `HTTP ${res.status}`
    );
  }

  return data;
};

// ===== FETCH WITH AUTH =====
const fetchWithAuth = async (
  url: string,
  options: any = {}
) => {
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

// ===== API =====
export const getParameters = async () => {
  return handleResponse(
    await fetchWithAuth(`${BASE_URL}/parameters`)
  );
};

export const getMyAlertSettings = async () => {
  return handleResponse(
    await fetchWithAuth(`${BASE_URL}/alert-settings/me`)
  );
};

export const getAlerts = async () => {
  return handleResponse(
    await fetchWithAuth(`${BASE_URL}/alerts`)
  );
};

export const saveAlertSetting = async (
  payload: AlertSetting
) => {
  return handleResponse(
    await fetchWithAuth(`${BASE_URL}/alert-settings`, {
      method: "POST",
      body: JSON.stringify(payload),
    })
  );
};

export const updateAlertSetting = async (
  id: number,
  payload: AlertSetting
) => {
  return handleResponse(
    await fetchWithAuth(
      `${BASE_URL}/alert-settings/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
      }
    )
  );
};

export const deleteAlertSetting = async (id: number) => {
  return handleResponse(
    await fetchWithAuth(
      `${BASE_URL}/alert-settings/${id}`,
      {
        method: "DELETE",
      }
    )
  );
};
// ===== GET LATEST ALERTS (CHO HOME) =====
export const getLatestAlerts = async () => {
  return handleResponse(
    await fetchWithAuth(`${BASE_URL}/alerts`)
  );
};