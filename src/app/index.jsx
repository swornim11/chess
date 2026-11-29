
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";

export default function HomeScreen() {
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(false);

  const colors = darkMode
    ? {
        background: "#171512",
        card: "#28231D",
        primary: "#C69B58",
        text: "#F5EBD9",
        secondary: "#B6A68F",
        border: "#44392B",
      }
    : {
        background: "#F5EFE3",
        card: "#FFFCF5",
        primary: "#795333",
        text: "#302316",
        secondary: "#88765F",
        border: "#E5D7C2",
      };

  const styles = createStyles(colors);

  const menuItems = [
    {
      title: "PLAY WITH FRIEND",
      subtitle: "Play with another player",
      icon: "♟",
      route: "/pvp",
    },
    {
      title: "PLAY WITH AI",
      subtitle: "Challenge the computer",
      icon: "♞",
      route: "/ai",
    },
    {
      title: "SETTINGS",
      subtitle: "Customize your experience",
      icon: "⚙",
      route: "/settings",
    },
    {
      title: "ABOUT",
      subtitle: "About our chess game",
      icon: "♔",
      route: "/about",
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle={darkMode ? "light-content" : "dark-content"}
        backgroundColor={colors.background}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.smallTitle}>WELCOME TO</Text>
            <Text style={styles.appName}>CHESS.</Text>
          </View>

          <TouchableOpacity
            style={styles.themeButton}
            onPress={() => setDarkMode(!darkMode)}
          >
            <Text style={styles.themeIcon}>
              {darkMode ? "☀" : "☾"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Hero Section */}
        <View style={styles.hero}>
          <Text style={styles.chessPiece}>♔</Text>

          <Text style={styles.heroTitle}>
            The Royal Game
          </Text>

          <Text style={styles.heroSubtitle}>
            Think. Strategize. Conquer.
          </Text>

          <View style={styles.goldLine} />
        </View>

        {/* Main Menu */}
        <Text style={styles.sectionTitle}>
          MAIN MENU
        </Text>

        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.menuCard}
            activeOpacity={0.75}
            onPress={() => router.push(item.route)}
          >
            <View style={styles.iconContainer}>
              <Text style={styles.menuIcon}>
                {item.icon}
              </Text>
            </View>

            <View style={styles.menuTextContainer}>
              <Text style={styles.menuTitle}>
                {item.title}
              </Text>

              <Text style={styles.menuSubtitle}>
                {item.subtitle}
              </Text>
            </View>

            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        ))}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            ♟ EVERY MOVE MATTERS ♟
          </Text>

          <Text style={styles.version}>
            VERSION 1.0.0
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (c) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.background,
    },

    content: {
      paddingHorizontal: 24,
      paddingTop: 20,
      paddingBottom: 35,
    },

    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },

    smallTitle: {
      fontSize: 11,
      letterSpacing: 3,
      color: c.secondary,
      fontWeight: "600",
    },

    appName: {
      fontSize: 34,
      fontWeight: "900",
      letterSpacing: 4,
      color: c.text,
    },

    themeButton: {
      width: 46,
      height: 46,
      borderRadius: 23,
      backgroundColor: c.card,
      borderWidth: 1,
      borderColor: c.border,
      alignItems: "center",
      justifyContent: "center",
    },

    themeIcon: {
      fontSize: 25,
      color: c.primary,
    },

    hero: {
      alignItems: "center",
      paddingVertical: 35,
      marginTop: 15,
    },

    chessPiece: {
      fontSize: 100,
      color: c.primary,
    },

    heroTitle: {
      fontSize: 26,
      fontWeight: "bold",
      color: c.text,
      marginTop: 5,
    },

    heroSubtitle: {
      fontSize: 14,
      color: c.secondary,
      marginTop: 8,
      letterSpacing: 1,
    },

    goldLine: {
      width: 65,
      height: 3,
      backgroundColor: "#C69B58",
      marginTop: 22,
      borderRadius: 5,
    },

    sectionTitle: {
      fontSize: 12,
      fontWeight: "bold",
      letterSpacing: 2,
      color: c.secondary,
      marginBottom: 15,
    },

    menuCard: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: c.card,
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: 12,
      padding: 16,
      marginBottom: 13,
    },

    iconContainer: {
      width: 48,
      height: 48,
      borderRadius: 10,
      backgroundColor: c.background,
      alignItems: "center",
      justifyContent: "center",
    },

    menuIcon: {
      fontSize: 26,
      color: c.primary,
    },

    menuTextContainer: {
      flex: 1,
      marginLeft: 14,
    },

    menuTitle: {
      fontSize: 13,
      fontWeight: "bold",
      letterSpacing: 1,
      color: c.text,
    },

    menuSubtitle: {
      fontSize: 11,
      color: c.secondary,
      marginTop: 5,
    },

    arrow: {
      fontSize: 27,
      color: c.primary,
    },

    footer: {
      alignItems: "center",
      marginTop: 25,
    },

    footerText: {
      fontSize: 11,
      color: c.primary,
      letterSpacing: 2,
      fontWeight: "bold",
    },

    version: {
      fontSize: 10,
      color: c.secondary,
      marginTop: 9,
    },
  });
