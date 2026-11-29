
import React from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";

import ChessPiece from "./ChessPiece";

export default function ChessBoard({
  board,
  selected,
  legalTargets,
  onSquarePress,
  checkmatedKingSquare,
}) {
  return (
    <View style={styles.board}>
      {board.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map((piece, colIndex) => {
            const square = String.fromCharCode(97 + colIndex) +
              (8 - rowIndex);

            const isLight = (rowIndex + colIndex) % 2 === 0;
            const isSelected = selected === square;
            const isLegalTarget = legalTargets.includes(square);
            const isCheckmatedKing =
              checkmatedKingSquare === square;

            return (
              <TouchableOpacity
                key={square}
                activeOpacity={0.85}
                style={[
                  styles.square,
                  {
                    backgroundColor: isLight
                      ? "#F0D9B5"
                      : "#B58863",
                  },
                  isSelected && styles.selectedSquare,
                  isCheckmatedKing && styles.checkmatedSquare,
                ]}
                onPress={() => onSquarePress(square)}
              >
                {piece && (
                  <ChessPiece piece={piece} />
                )}

                {isLegalTarget && !piece && (
                  <View style={styles.moveDot} />
                )}

                {isLegalTarget && piece && (
                  <View style={styles.captureMark} />
                )}

                {isCheckmatedKing && (
                  <View
                    pointerEvents="none"
                    style={styles.checkmateOverlay}
                  />
                )}

                {colIndex === 0 && (
                  <Text
                    style={[
                      styles.coordinate,
                      styles.rankCoordinate,
                    ]}
                  >
                    {8 - rowIndex}
                  </Text>
                )}

                {rowIndex === 7 && (
                  <Text
                    style={[
                      styles.coordinate,
                      styles.fileCoordinate,
                    ]}
                  >
                    {String.fromCharCode(97 + colIndex)}
                  </Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    flex: 1,
    width: "100%",
    height: "100%",
  },

  row: {
    flex: 1,
    flexDirection: "row",
  },

  square: {
    flex: 1,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
  },

  selectedSquare: {
    backgroundColor: "#F7EC59",
  },

  checkmatedSquare: {
    backgroundColor: "#C98282",
    borderColor: "#A85F5F",
backgroundColor: "rgba(168, 95, 95, 0.12)",
  },

  checkmateOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 4,
    borderColor: "#B71C1C",
    backgroundColor: "rgba(229, 57, 53, 0.30)",
  },

  moveDot: {
    width: "28%",
    height: "28%",
    borderRadius: 100,
    backgroundColor: "rgba(30, 100, 50, 0.55)",
  },

  captureMark: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 4,
    borderColor: "rgba(30, 100, 50, 0.55)",
    borderRadius: 100,
  },

  coordinate: {
    position: "absolute",
    fontSize: 9,
    fontWeight: "800",
    color: "#302316",
    zIndex: 2,
  },

  rankCoordinate: {
    top: 2,
    left: 3,
  },

  fileCoordinate: {
    bottom: 2,
    right: 3,
  },
});
