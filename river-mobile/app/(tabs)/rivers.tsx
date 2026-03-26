import { Picker } from "@react-native-picker/picker";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    View
} from "react-native";
import MapView, { Marker } from "react-native-maps";

import { getRivers, getStationsMap } from "../../src/api/riverApi";
import { getColor } from "../../src/utils/getColor";

const DEFAULT_REGION = {
  latitude: 16.1,
  longitude: 107.2,
  latitudeDelta: 6,
  longitudeDelta: 6,
};

export default function RiversScreen() {
  const mapRef = useRef<any>(null);

  const [rivers, setRivers] = useState<any[]>([]);
  const [stations, setStations] = useState<any[]>([]);
  const [selectedRiverId, setSelectedRiverId] = useState<number | null>(null);
  const [selectedStation, setSelectedStation] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // ===== LOAD DATA =====
  useEffect(() => {
    (async () => {
      try {
        const [r, s] = await Promise.all([
          getRivers(),
          getStationsMap(),
        ]);

        setRivers(r);
        setStations(s);

        if (r.length > 0) {
          setSelectedRiverId(r[0].riverId);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ===== FILTER STATIONS =====
  const filteredStations = useMemo(() => {
    if (!selectedRiverId) return [];

    return stations.filter(
      (s) => String(s.riverId) === String(selectedRiverId)
    );
  }, [stations, selectedRiverId]);

  // ===== AUTO ZOOM TO RIVER =====
  useEffect(() => {
    if (filteredStations.length === 0) return;

    const first = filteredStations[0];

    mapRef.current?.animateToRegion(
      {
        latitude: Number(first.latitude),
        longitude: Number(first.longitude),
        latitudeDelta: 1,
        longitudeDelta: 1,
      },
      800
    );
  }, [filteredStations]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* ===== DROPDOWN ===== */}
      <View style={styles.dropdown}>
        <Picker
          selectedValue={selectedRiverId}
          onValueChange={(value) => {
            setSelectedRiverId(value);
            setSelectedStation(null);
          }}
        >
          {rivers.map((r) => (
            <Picker.Item
              key={r.riverId}
              label={r.riverName}
              value={r.riverId}
            />
          ))}
        </Picker>
      </View>

      {/* ===== MAP ===== */}
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={DEFAULT_REGION}
      >
        {filteredStations.map((s) => {
          if (s.latitude == null || s.longitude == null) return null;

          const color =
            getColor(s.waterLevelStatus, s.waterLevel) || "red";

          return (
            <Marker
              key={s.stationId}
              coordinate={{
                latitude: Number(s.latitude),
                longitude: Number(s.longitude),
              }}
              pinColor={color}
              onPress={() => {
                setSelectedStation(s);
              }}
            />
          );
        })}
      </MapView>

      {/* ===== INFO CARD ===== */}
      {selectedStation && (
        <View style={styles.card}>
          <Text style={styles.title}>
            {selectedStation.stationName}
          </Text>

          <Text style={styles.sub}>
            {selectedStation.riverName}
          </Text>

          <View style={styles.row}>
            <View>
              <Text style={styles.label}>Water Level</Text>
              <Text style={styles.value}>
                {selectedStation.waterLevel?.toFixed?.(2) ?? "--"} m
              </Text>
            </View>

            <View>
              <Text style={styles.label}>Status</Text>
              <Text style={styles.value}>
                {selectedStation.waterLevelStatus}
              </Text>
            </View>
          </View>

          <View style={styles.row}>
            <View>
              <Text style={styles.label}>DO</Text>
              <Text style={styles.value}>
                {selectedStation.latestValues?.DO ?? "--"}
              </Text>
            </View>

            <View>
              <Text style={styles.label}>pH</Text>
              <Text style={styles.value}>
                {selectedStation.latestValues?.PH ?? "--"}
              </Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

// ===== STYLE =====
const styles = StyleSheet.create({
  container: { flex: 1 },

  map: { flex: 1 },

  dropdown: {
    position: "absolute",
    top: 50,
    left: 12,
    right: 12,
    backgroundColor: "#fff",
    borderRadius: 12,
    zIndex: 10,
  },

  card: {
    position: "absolute",
    bottom: 20,
    left: 12,
    right: 12,
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 14,
    elevation: 6,
  },

  title: {
    fontWeight: "bold",
    fontSize: 16,
  },

  sub: {
    color: "#666",
    marginBottom: 6,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },

  label: {
    color: "#888",
    fontSize: 12,
  },

  value: {
    fontWeight: "bold",
    fontSize: 14,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});