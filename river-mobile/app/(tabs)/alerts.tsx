import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import RNPickerSelect from "react-native-picker-select";

import {
    AlertSetting,
    deleteAlertSetting,
    getMyAlertSettings,
    getParameters,
    saveAlertSetting,
} from "../../src/api/alertApi";
import { getRivers, getStationsMap } from "../../src/api/riverApi";

interface Parameter {
  parameterId: number;
  name: string;
  code: string;
}

interface River {
  riverId: number;
  name: string;
}

interface Station {
  stationId: number;
  stationName: string;
}

const DEFAULT_RULE_TYPE = "THRESHOLD";
const DEFAULT_SCOPE_TYPE = "STATION";
const DEFAULT_SEVERITY = "WARNING";

export default function AlertSettingsScreen() {
  const [parameters, setParameters] = useState<Parameter[]>([]);
  const [rivers, setRivers] = useState<River[]>([]);
  const [stations, setStations] = useState<Station[]>([]);
  const [alerts, setAlerts] = useState<AlertSetting[]>([]);
  const [loading, setLoading] = useState(false);
  const [initLoading, setInitLoading] = useState(true);

  const [form, setForm] = useState<Partial<AlertSetting>>({
    parameterCode: "",
    scopeType: "STATION",
    scopeId: undefined,
    minValue: 0,
    maxValue: 0,
    isActive: true,
    severity: DEFAULT_SEVERITY,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setInitLoading(true);
      const [paraList, alertList, riverList, stationList] =
        await Promise.all([
          getParameters(),
          getMyAlertSettings(),
          getRivers(),
          getStationsMap(),
        ]);

      setParameters(Array.isArray(paraList) ? paraList : []);
      setAlerts(Array.isArray(alertList) ? alertList : []);
      setRivers(Array.isArray(riverList) ? riverList : []);
      setStations(Array.isArray(stationList) ? stationList : []);

      // set default scopeId if not chosen
      if (stationList?.[0]?.stationId) {
        setForm((prev) => ({
          ...prev,
          scopeId: prev.scopeId ?? stationList[0].stationId,
        }));
      }
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "Load data failed");
    } finally {
      setInitLoading(false);
    }
  };

  const handleSave = async () => {
    if (!form.parameterCode || !form.scopeId) {
      Alert.alert("Error", "Vui lòng chọn thông số và phạm vi");
      return;
    }

    if ((form.minValue ?? 0) > (form.maxValue ?? 0)) {
      Alert.alert("Error", "Min value không được lớn hơn Max value");
      return;
    }

    try {
      setLoading(true);
      await saveAlertSetting({
        parameterCode: form.parameterCode,
        minValue: form.minValue,
        maxValue: form.maxValue,
        isActive: form.isActive ?? true,
        ruleType: DEFAULT_RULE_TYPE,
        scopeType: form.scopeType ?? DEFAULT_SCOPE_TYPE,
        scopeId: form.scopeId ?? 1,
        severity: form.severity ?? DEFAULT_SEVERITY,
      });
      Alert.alert("Success", "Saved successfully");
      setForm({
        parameterCode: "",
        scopeType: "STATION",
        scopeId: stations?.[0]?.stationId,
        minValue: 0,
        maxValue: 0,
        isActive: true,
        severity: DEFAULT_SEVERITY,
      });
      loadData();
    } catch (err: any) {
      console.log(err);
      Alert.alert("Error", err.message || "Save failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    Alert.alert("Confirm", "Bạn có chắc muốn xóa?", [
      { text: "Hủy" },
      {
        text: "Xóa",
        onPress: async () => {
          try {
            await deleteAlertSetting(id);
            loadData();
          } catch (err) {
            console.log(err);
            Alert.alert("Error", "Delete failed");
          }
        },
      },
    ]);
  };

  const toggleAlert = async (alert: AlertSetting) => {
    try {
      await saveAlertSetting({
        ...alert,
        isActive: !alert.isActive,
      });
      loadData();
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "Update failed");
    }
  };

  if (initLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Thêm Cảnh báo mới</Text>

      <Text style={styles.label}>Thông số</Text>
      <RNPickerSelect
        onValueChange={(val) =>
          setForm((prev) => ({ ...prev, parameterCode: val }))
        }
        value={form.parameterCode}
        placeholder={{ label: "Chọn thông số", value: null }}
        items={parameters.map((p) => ({
          label: p.name,
          value: p.code,
        }))}
      />

      <Text style={styles.label}>Phạm vi</Text>
      <RNPickerSelect
        onValueChange={(val) =>
          setForm((prev) => ({
            ...prev,
            scopeType: val,
            scopeId:
              val === "STATION"
                ? stations?.[0]?.stationId
                : rivers?.[0]?.riverId,
          }))
        }
        value={form.scopeType}
        placeholder={{ label: "Chọn phạm vi", value: null }}
        items={[
          { label: "Trạm", value: "STATION" },
          { label: "Sông", value: "RIVER" },
        ]}
      />

      {form.scopeType === "STATION" ? (
        <>
          <Text style={styles.label}>Chọn trạm</Text>
          <RNPickerSelect
            onValueChange={(val) =>
              setForm((prev) => ({ ...prev, scopeId: val }))
            }
            value={form.scopeId}
            placeholder={{ label: "Chọn trạm", value: null }}
            items={stations.map((s) => ({
              label: s.stationName,
              value: s.stationId,
            }))}
          />
        </>
      ) : (
        <>
          <Text style={styles.label}>Chọn sông</Text>
          <RNPickerSelect
            onValueChange={(val) =>
              setForm((prev) => ({ ...prev, scopeId: val }))
            }
            value={form.scopeId}
            placeholder={{ label: "Chọn sông", value: null }}
            items={rivers.map((r) => ({
              label: r.name,
              value: r.riverId,
            }))}
          />
        </>
      )}

      <Text style={styles.label}>Giá trị tối thiểu (Min)</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={String(form.minValue ?? "")}
        onChangeText={(v) =>
          setForm((prev) => ({ ...prev, minValue: parseFloat(v) || 0 }))
        }
      />

      <Text style={styles.label}>Giá trị tối đa (Max)</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={String(form.maxValue ?? "")}
        onChangeText={(v) =>
          setForm((prev) => ({ ...prev, maxValue: parseFloat(v) || 0 }))
        }
      />

      <Text style={styles.label}>Mức độ</Text>
      <RNPickerSelect
        onValueChange={(val) => setForm((prev) => ({ ...prev, severity: val }))}
        value={form.severity}
        placeholder={{ label: "Chọn mức độ", value: null }}
        items={[
          { label: "Warning", value: "WARNING" },
          { label: "Critical", value: "CRITICAL" },
        ]}
      />

      <View style={{ flexDirection: "row", marginTop: 10, marginBottom: 20 }}>
        <Text style={{ flex: 1, lineHeight: 40 }}>Kích hoạt</Text>
        <TouchableOpacity
          style={{
            width: 50,
            height: 30,
            backgroundColor: form.isActive ? "#007bff" : "#ccc",
            borderRadius: 15,
            justifyContent: "center",
          }}
          onPress={() => setForm((prev) => ({ ...prev, isActive: !prev.isActive }))}
        >
          <View
            style={{
              width: 24,
              height: 24,
              backgroundColor: "#fff",
              borderRadius: 12,
              marginLeft: form.isActive ? 24 : 2,
            }}
          />
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.button} onPress={handleSave} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? "Saving..." : "Lưu cảnh báo"}</Text>
      </TouchableOpacity>

      <Text style={[styles.title, { marginTop: 30 }]}>Cảnh báo hiện tại</Text>

      {alerts.length === 0 && <Text>Chưa có cấu hình cảnh báo</Text>}

      {alerts.map((a, index) => {
        // unique key to fix duplicate key error
        const key =
          a.settingId ?? `${a.parameterCode}-${a.scopeType}-${a.scopeId}-${index}`;

        const scopeName =
          a.scopeType === "STATION"
            ? stations.find((s) => s.stationId === a.scopeId)?.stationName
            : rivers.find((r) => r.riverId === a.scopeId)?.name;

        return (
          <View key={key} style={styles.alertCard}>
            <Text>
              {a.parameterCode} - {scopeName}
            </Text>
            <Text>
              Min: {a.minValue} | Max: {a.maxValue} | Severity: {a.severity}
            </Text>

            <View style={{ flexDirection: "row", marginTop: 5 }}>
              <TouchableOpacity
                style={[
                  styles.smallButton,
                  { backgroundColor: a.isActive ? "#007bff" : "#ccc" },
                ]}
                onPress={() => toggleAlert(a)}
              >
                <Text style={styles.smallButtonText}>{a.isActive ? "Bật" : "Tắt"}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.smallButton, { backgroundColor: "#ff4d4d" }]}
                onPress={() => a.settingId && handleDelete(a.settingId)}
              >
                <Text style={styles.smallButtonText}>Xóa</Text>
              </TouchableOpacity>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 10 },
  label: { marginTop: 10 },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 6,
    padding: 8,
    marginBottom: 8,
  },
  button: {
    backgroundColor: "#007bff",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "bold" },
  alertCard: {
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
  },
  smallButton: {
    flex: 1,
    padding: 8,
    borderRadius: 6,
    marginRight: 5,
    alignItems: "center",
  },
  smallButtonText: { color: "#fff", fontWeight: "bold" },
});