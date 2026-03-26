import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Tabs, router } from "expo-router";
import { useEffect, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";

export default function TabLayout() {

  const [logged, setLogged] = useState(false);
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    const checkLogin = async () => {

      try {

        const token = await AsyncStorage.getItem("token");
        const name = await AsyncStorage.getItem("fullName");

        if (!token || token === "undefined" || token === "null") {

          setLogged(false);
          setLoading(false);

          router.replace("/login");
          return;
        }

        setLogged(true);
        setFullName(name || "User");
        setLoading(false);

      } catch (err) {

        console.log("CHECK LOGIN ERROR:", err);

        setLogged(false);
        setLoading(false);

        router.replace("/login");
      }
    };

    checkLogin();

  }, []);

  /* ================= HEADER RIGHT ================= */

  const HeaderRight = () => {

    const [open, setOpen] = useState(false);

    const handleLogout = async () => {
      try {
        await AsyncStorage.clear(); // clear luôn cho gọn

        setLogged(false);
        setOpen(false);

        router.replace("/login");
      } catch (err) {
        console.log("LOGOUT ERROR:", err);
      }
    };

    if (!logged) {
      return (
        <View style={{ flexDirection: "row", marginRight: 10 }}>
          <TouchableOpacity
            onPress={() => router.push("/login")}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 6,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: "#2563EB",
              marginRight: 8
            }}
          >
            <Text style={{ color: "#2563EB", fontWeight: "600" }}>
              Login
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push("/register")}
            style={{
              backgroundColor: "#2563EB",
              paddingHorizontal: 14,
              paddingVertical: 6,
              borderRadius: 8
            }}
          >
            <Text style={{ color: "#fff", fontWeight: "600" }}>
              Register
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={{ marginRight: 15 }}>

        {/* overlay */}
        {open && (
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => setOpen(false)}
            style={{
              position: "absolute",
              top: -1000,
              left: -1000,
              right: -1000,
              bottom: -1000,
              zIndex: 1
            }}
          />
        )}

        {/* USER */}
        <TouchableOpacity
          onPress={() => setOpen(!open)}
          style={{
            flexDirection: "row",
            alignItems: "center",
            zIndex: 2
          }}
        >
          <Ionicons name="person-circle" size={26} color="#2563EB" />

          <Text style={{
            marginLeft: 5,
            fontWeight: "600"
          }}>
            {fullName}
          </Text>

          <Ionicons
            name={open ? "chevron-up" : "chevron-down"}
            size={16}
            style={{ marginLeft: 4 }}
          />
        </TouchableOpacity>

        {/* DROPDOWN */}
        {open && (
          <View style={{
            position: "absolute",
            top: 35,
            right: 0,
            backgroundColor: "#fff",
            borderRadius: 10,
            paddingVertical: 8,
            width: 140,

            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1,
            shadowRadius: 6,
            elevation: 5,
            zIndex: 3
          }}>

            <TouchableOpacity
              onPress={() => {
                setOpen(false);
                router.push("/profile");
              }}
              style={{
                paddingVertical: 10,
                paddingHorizontal: 12
              }}
            >
              <Text style={{ fontWeight: "500" }}>
                Profile
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleLogout}
              style={{
                paddingVertical: 10,
                paddingHorizontal: 12
              }}
            >
              <Text style={{
                color: "#ef4444",
                fontWeight: "600"
              }}>
                Logout
              </Text>
            </TouchableOpacity>

          </View>
        )}

      </View>
    );
  };

  /* ================= LOADING ================= */

  if (loading) return null;

  /* ================= TABS ================= */

  return (
    <Tabs
      screenOptions={{

        headerStyle: {
          backgroundColor: "#fff"
        },

        headerTitleStyle: {
          color: "#000",
          fontWeight: "600"
        },

        tabBarActiveTintColor: "#2563EB",
        tabBarInactiveTintColor: "#000",

        tabBarStyle: {
          backgroundColor: "#fff",
          borderTopColor: "#e5e7eb",
          height: 65,
          paddingBottom: 8
        },

        tabBarLabelStyle: {
          fontWeight: "600"
        },

        headerRight: () => <HeaderRight />
      }}
    >

      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          )
        }}
      />

      <Tabs.Screen
        name="rivers"
        options={{
          title: "Rivers",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="water" size={size} color={color} />
          )
        }}
      />

      <Tabs.Screen
        name="alerts"
        options={{
          title: "Alerts",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="warning" size={size} color={color} />
          )
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          )
        }}
      />

    </Tabs>
  );
}