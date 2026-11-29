
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

const OPTIONS = [
  {
    id: "white",
    title: "Play as White",
    description: "You move first. AI plays Black.",
    icon: "♔",
  },
  {
    id: "black",
    title: "Play as Black",
    description: "AI plays White and moves first.",
    icon: "♚",
  },
  {
    id: "random",
    title: "Random",
    description: "Your colour changes every new game.",
    icon: "🎲",
  },
];

export default function Settings() {
  const router = useRouter();

  const [playSide, setPlaySide] = useState("white");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadSettings() {
      try {
        const saved = await AsyncStorage.getItem("aiPlaySide");

        if (["white", "black", "random"].includes(saved)) {
          setPlaySide(saved);
        }
      } catch (error) {
        console.log("Could not load settings:", error);
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, []);

  async function selectSide(value) {
    setPlaySide(value);
    setSaving(true);

    try {
      await AsyncStorage.setItem("aiPlaySide", value);
    } catch (error) {
      console.log("Could not save settings:", error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>

        <Text style={styles.heading}>Settings</Text>
        <Text style={styles.subtitle}>Customize your chess experience</Text>
      </View>

      <Text style={styles.sectionTitle}>AI GAME PREFERENCES</Text>

      <Text style={styles.label}>Choose your playing colour</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#795333" />
      ) : (
        <View style={styles.options}>
          {OPTIONS.map((option) => {
            const selected = playSide === option.id;

            return (
              <Pressable
                key={option.id}
                onPress={() => selectSide(option.id)}
                style={[
                  styles.option,
                  selected && styles.selectedOption,
                ]}
              >
                <Text style={styles.icon}>{option.icon}</Text>

                <View style={styles.optionContent}>
                  <Text style={styles.optionTitle}>
                    {option.title}
                  </Text>

                  <Text style={styles.description}>
                    {option.description}
                  </Text>
                </View>

                <View
                  style={[
                    styles.radio,
                    selected && styles.radioSelected,
                  ]}
                >
                  {selected && <View style={styles.radioDot} />}
                </View>
              </Pressable>
            );
          })}
        </View>
      )}

      <Text style={styles.note}>
        Your selection is saved automatically and applies to
        your next AI game.
      </Text>

      {saving && (
        <Text style={styles.saving}>Saving preferences...</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5EFE3",
    padding: 20,
    paddingTop: 35,
  },
  header: {
    marginBottom: 35,
  },
  back: {
    fontSize: 16,
    color: "#795333",
    fontWeight: "600",
    marginBottom: 22,
  },
  heading: {
    fontSize: 29,
    fontWeight: "bold",
    color: "#302316",
  },
  subtitle: {
    fontSize: 14,
    color: "#88765F",
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#88765F",
    letterSpacing: 1.2,
    marginBottom: 12,
  },
  label: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#302316",
    marginBottom: 16,
  },
  options: {
    gap: 13,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFCF5",
    borderWidth: 1,
    borderColor: "#E5D7C2",
    borderRadius: 15,
    padding: 16,
  },
  selectedOption: {
    borderColor: "#795333",
    borderWidth: 2,
  },
  icon: {
    fontSize: 29,
    marginRight: 14,
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#302316",
  },
  description: {
    fontSize: 12,
    color: "#88765F",
    marginTop: 5,
  },
  radio: {
    width: 21,
    height: 21,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "#B6A68F",
    alignItems: "center",
    justifyContent: "center",
  },
  radioSelected: {
    borderColor: "#795333",
  },
  radioDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: "#795333",
  },
  note: {
    fontSize: 13,
    color: "#88765F",
    lineHeight: 20,
    marginTop: 22,
  },
  saving: {
    color: "#795333",
    fontSize: 12,
    marginTop: 12,
  },
});
