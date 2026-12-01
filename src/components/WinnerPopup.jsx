
import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

export default function WinnerPopup({
  visible,
  winner,
  reason = "Checkmate!",
  onNewGame,
  onViewBoard,
}) {
  const isDraw = winner === "Draw";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onViewBoard}
    >
      <View style={styles.overlay}>
        <View style={styles.popup}>
          {/* Crown */}
          <Text style={styles.crown}>♔</Text>

          {/* Result title */}
          <Text style={styles.title}>
            {isDraw ? "It's a Draw!" : "Victory!"}
          </Text>

          {/* Winner name */}
          <Text style={styles.winner}>
            {isDraw
              ? "Well Played!"
              : winner === "You"
              ? "You Win!"
              : `${winner} Wins!`}
          </Text>

          {/* Reason */}
          <Text style={styles.reason}>{reason}</Text>

          {/* New Game Button */}
          <TouchableOpacity
            style={styles.newGameButton}
            onPress={onNewGame}
            activeOpacity={0.8}
          >
            <Text style={styles.newGameText}>New Game</Text>
          </TouchableOpacity>

          {/* View Board Button */}
          <TouchableOpacity
            style={styles.viewButton}
            onPress={onViewBoard}
            activeOpacity={0.7}
          >
            <Text style={styles.viewText}>View Board</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },

  popup: {
    width: "100%",
    maxWidth: 340,
    backgroundColor: "#FFFDF7",
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
    elevation: 12,
  },

  crown: {
    fontSize: 65,
    color: "#D4A52C",
    marginBottom: 8,
  },

  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#D4A52C",
  },

  winner: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#252B35",
    marginTop: 12,
  },

  reason: {
    fontSize: 15,
    color: "#777",
    marginTop: 8,
    marginBottom: 28,
    textAlign: "center",
  },

  newGameButton: {
    width: "100%",
    backgroundColor: "#D4A52C",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },

  newGameText: {
    color: "#252B35",
    fontSize: 16,
    fontWeight: "bold",
  },

  viewButton: {
    width: "100%",
    padding: 14,
    alignItems: "center",
    marginTop: 8,
  },

  viewText: {
    color: "#555",
    fontSize: 15,
    fontWeight: "600",
  },
});
