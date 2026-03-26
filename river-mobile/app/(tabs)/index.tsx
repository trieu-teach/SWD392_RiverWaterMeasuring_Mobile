import { getLatestAlerts } from "@/src/api/alertApi";
import { getRiverDetail, getRivers } from "@/src/api/riverApi";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    View
} from "react-native";

export default function HomeMobile() {
  const [rivers, setRivers] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      await Promise.all([fetchRivers(), fetchAlerts()]);
    } catch (e) {
      console.log(e);
    }
    setLoading(false);
  };

  // ===== RIVERS =====
  const fetchRivers = async () => {
    const data = await getRivers();

    const riversWithData = await Promise.all(
      data.slice(0, 10).map(async (r: any) => {
        const detail = await getRiverDetail(r.riverId);

        const status = detail?.currentStatus ?? [];

        // helper lấy value theo code
        const getValue = (code: string) =>
          status.find((s: any) => s.parameterCode === code)
            ?.averageValue ?? 0;

        return {
          ...r,
          level: getValue("WL"),
          parameters: {
            EC: getValue("EC"),     // độ dẫn điện
            DO: getValue("DO"),     // oxy hòa tan
            PH: getValue("PH"),     // pH
            FLOW: getValue("FLOW")  // vận tốc
          }
        };
      })
    );

    setRivers(riversWithData);
  };

  // ===== ALERTS =====
  const fetchAlerts = async () => {
    try {
      const data = await getLatestAlerts();

      const formatted = (data || []).map((a: any, i: number) => ({
        key: i,
        riverName: a.riverName || "-",
        stationName: a.stationName || "-",
        parameterName: a.parameterName || a.parameterCode || "-",
        value: a.triggeredValue ?? "-",
        severity: (a.severity || "").toUpperCase()
      }));

      setAlerts(formatted);
    } catch {
      setAlerts([]);
    }
  };

  // ===== LOADING =====
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* TITLE */}
      <Text style={styles.title}>🌊 River Monitoring</Text>

      {/* ===== RIVERS ===== */}
      <Text style={styles.section}>Monitored Rivers</Text>

      {rivers.map((river) => (
        <View key={river.riverId} style={styles.card}>

          {/* HEADER */}
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.name}>{river.riverName}</Text>
              <Text style={styles.sub}>{river.region}</Text>
            </View>
            <Text style={styles.online}>Online</Text>
          </View>

          {/* WATER LEVEL */}
          <View style={{ marginTop: 10 }}>
            <Text>Water Level</Text>
            <Text style={styles.level}>{river.level} m</Text>

            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${Math.min((river.level / 5) * 100, 100)}%` }
                ]}
              />
            </View>
          </View>

          {/* PARAMETERS (GIỐNG WEB) */}
          <View style={styles.paramGrid}>
            <View style={styles.paramItem}>
              <Text style={styles.paramLabel}>Độ dẫn điện</Text>
              <Text>{river.parameters.EC} µS/cm</Text>
            </View>

            <View style={styles.paramItem}>
              <Text style={styles.paramLabel}>Oxy hòa tan</Text>
              <Text>{river.parameters.DO} mg/L</Text>
            </View>

            <View style={styles.paramItem}>
              <Text style={styles.paramLabel}>Vận tốc</Text>
              <Text>{river.parameters.FLOW} m/s</Text>
            </View>

            <View style={styles.paramItem}>
              <Text style={styles.paramLabel}>Độ pH</Text>
              <Text>{river.parameters.PH}</Text>
            </View>

            <View style={styles.paramItem}>
              <Text style={styles.paramLabel}>Mực nước</Text>
              <Text>{river.level} m</Text>
            </View>
          </View>
        </View>
      ))}

      {/* ===== ALERTS ===== */}
      <Text style={styles.section}>Active Alerts</Text>

      {alerts.length === 0 ? (
        <View style={styles.card}>
          <Text>No active alerts</Text>
        </View>
      ) : (
        alerts.map((a) => (
          <View key={a.key} style={styles.alertCard}>
            <Text style={styles.alertTitle}>
              {a.riverName} • {a.stationName}
            </Text>
            <Text>
              {a.parameterName}: {a.value}
            </Text>
            <Text>Severity: {a.severity}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

// ===== STYLE =====
const styles = StyleSheet.create({
  container: { flex: 1, padding: 12 },

  title: { fontSize: 22, fontWeight: "bold", marginBottom: 10 },

  section: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 10
  },

  card: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 3
  },

  name: { fontSize: 16, fontWeight: "bold" },
  sub: { color: "#666" },

  level: { fontSize: 18, fontWeight: "bold", color: "green" },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between"
  },

  online: { color: "green" },

  progressBar: {
    height: 6,
    backgroundColor: "#eee",
    borderRadius: 10,
    marginTop: 6
  },

  progressFill: {
    height: 6,
    backgroundColor: "#1890ff",
    borderRadius: 10
  },

  paramGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 10
  },

  paramItem: {
    width: "50%",
    marginTop: 8
  },

  paramLabel: {
    fontSize: 12,
    color: "#666"
  },

  alertCard: {
    backgroundColor: "#fff3cd",
    padding: 10,
    borderRadius: 10,
    marginBottom: 10
  },

  alertTitle: { fontWeight: "bold" },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center"
  }
});