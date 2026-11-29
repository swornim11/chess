
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";

export default function About() {
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(false);

  const colors = darkMode
    ? {
        background: "#1E1B18",
        card: "#302820",
        text: "#F5EFE3",
        secondary: "#C0AD96",
        border: "#594735",
        accent: "#C49A6C",
      }
    : {
        background: "#F5EFE3",
        card: "#FFFCF5",
        text: "#302316",
        secondary: "#88765F",
        border: "#E5D7C2",
        accent: "#795333",
      };

  const styles = createStyles(colors);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>‹ Back</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setDarkMode(!darkMode)}
          style={styles.themeButton}
        >
          <Text style={styles.themeText}>
            {darkMode ? "☀️" : "🌙"}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>About</Text>
      <Text style={styles.subtitle}>Discover our chess game</Text>

      {/* About Game */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>♟ About the Chess Game</Text>
        <Text style={styles.description}>
          Welcome to our Chess Game! This application allows you to enjoy
          the classic game of chess with friends or challenge the computer.
          It is designed to provide a simple and enjoyable chess experience.
        </Text>
      </View>

      {/* App Information */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📱 App Information</Text>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>App Name</Text>
          <Text style={styles.infoValue}>Chess Game</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Version</Text>
          <Text style={styles.infoValue}>1.0.0</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Platform</Text>
          <Text style={styles.infoValue}>Android</Text>
        </View>
      </View>

      {/* Developer Information */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>👨‍💻 Developer Information</Text>
        <Text style={styles.description}>
          This application was developed as a chess game project.
          It was created to provide a simple and enjoyable chess experience.
        </Text>
      </View>

      {/* Chess Rules */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📖 Basic Chess Rules</Text>

        <Text style={styles.ruleTitle}>1. Objective</Text>
        <Text style={styles.description}>
          The main objective is to checkmate your opponent's king.
        </Text>

        <Text style={styles.ruleTitle}>2. Pawn</Text>
        <Text style={styles.description}>
          Moves forward one square and captures diagonally.
        </Text>

        <Text style={styles.ruleTitle}>3. Rook</Text>
        <Text style={styles.description}>
          Moves horizontally and vertically.
        </Text>

        <Text style={styles.ruleTitle}>4. Knight</Text>
        <Text style={styles.description}>
          Moves in an L-shape.
        </Text>

        <Text style={styles.ruleTitle}>5. Bishop</Text>
        <Text style={styles.description}>
          Moves diagonally.
        </Text>

        <Text style={styles.ruleTitle}>6. Queen</Text>
        <Text style={styles.description}>
          Moves horizontally, vertically, and diagonally.
        </Text>

        <Text style={styles.ruleTitle}>7. King</Text>
        <Text style={styles.description}>
          Moves one square in any direction.
        </Text>
      </View>

      {/* Personal Credit */}
      <View style={styles.creditSection}>
        <Text style={styles.creditTitle}>Made With ♡</Text>
        <Text style={styles.creditText}>Designed & Developed by</Text>
        <Text style={styles.developerName}>Swornim Maharjan</Text>
        <Text style={styles.creditMessage}>
          Thank you for playing Chess Game!
        </Text>
      </View>

      {/* Footer */}
      <Text style={styles.footer}>Chess Game • Version 1.0.0</Text>
    </ScrollView>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      padding: 20,
      paddingBottom: 35,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 25,
    },
    backButton: {
      color: colors.accent,
      fontSize: 17,
      fontWeight: "600",
    },
    themeButton: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 20,
      padding: 10,
    },
    themeText: {
      fontSize: 18,
    },
    title: {
      fontSize: 30,
      fontWeight: "bold",
      color: colors.text,
    },
    subtitle: {
      fontSize: 15,
      color: colors.secondary,
      marginTop: 5,
      marginBottom: 22,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: 15,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 18,
      marginBottom: 16,
    },
    cardTitle: {
      fontSize: 18,
      fontWeight: "bold",
      color: colors.text,
      marginBottom: 14,
    },
    description: {
      fontSize: 14,
      lineHeight: 23,
      color: colors.secondary,
    },
    infoRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    infoLabel: {
      fontSize: 14,
      color: colors.secondary,
    },
    infoValue: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.text,
    },
    ruleTitle: {
      fontSize: 15,
      fontWeight: "bold",
      color: colors.text,
      marginTop: 10,
      marginBottom: 4,
    },
    creditSection: {
      alignItems: "center",
      padding: 20,
      marginTop: 5,
      marginBottom: 15,
    },
    creditTitle: {
      fontSize: 18,
      fontWeight: "bold",
      color: colors.accent,
      marginBottom: 8,
    },
    creditText: {
      fontSize: 13,
      color: colors.secondary,
    },
    developerName: {
      fontSize: 20,
      fontWeight: "bold",
      color: colors.text,
      marginTop: 5,
    },
    creditMessage: {
      fontSize: 12,
      color: colors.secondary,
      marginTop: 8,
    },
    footer: {
      textAlign: "center",
      color: colors.secondary,
      fontSize: 12,
      marginTop: 10,
    },
  });
