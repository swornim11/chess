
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
  lastMove,
  flipped = false,
}) {
  // Rotate rows and columns when playing as Black.
  const displayedBoard = flipped
    ? [...board]
        .reverse()
        .map((row) => [...row].reverse())
    : board;

  return (
    <View style={styles.board}>
      {displayedBoard.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map((piece, colIndex) => {
            // Convert displayed position to actual chess coordinates.
            const actualRow = flipped ? 7 - rowIndex : rowIndex;
            const actualCol = flipped ? 7 - colIndex : colIndex;

            const square =
              String.fromCharCode(97 + actualCol) +
              (8 - actualRow);

            const isLight =
              (actualRow + actualCol) % 2 === 0;

            const isSelected = selected === square;

            const isLegalTarget =
              legalTargets.includes(square);

            const isCheckmatedKing =
              checkmatedKingSquare === square;

            // Last move highlighting.
            const isLastMove =
              lastMove &&
              (lastMove.from === square ||
                lastMove.to === square);

            const isLastMoveFrom =
              lastMove?.from === square;

            const isLastMoveTo =
              lastMove?.to === square;

            // Display correct coordinates after rotation.
            const showRank = flipped
              ? colIndex === 7
              : colIndex === 0;

            const showFile = flipped
              ? rowIndex === 0
              : rowIndex === 7;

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

                  isLastMove && styles.lastMoveSquare,

                  isSelected && styles.selectedSquare,

                  isCheckmatedKing &&
                    styles.checkmatedSquare,
                ]}
                onPress={() => onSquarePress(square)}
              >
                {piece && (
                  <ChessPiece piece={piece} />
                )}

                {/* Legal move indicator */}
                {isLegalTarget && !piece && (
                  <View style={styles.moveDot} />
                )}

                {/* Capture indicator */}
                {isLegalTarget && piece && (
                  <View style={styles.captureMark} />
                )}

                {/* Last move indicator */}
                {isLastMove && (
                  <View
                    pointerEvents="none"
                    style={[
                      styles.lastMoveOverlay,
                      isLastMoveFrom &&
                        styles.lastMoveFromOverlay,
                      isLastMoveTo &&
                        styles.lastMoveToOverlay,
                    ]}
                  />
                )}

                {/* Checkmate indicator */}
                {isCheckmatedKing && (
                  <View
                    pointerEvents="none"
                    style={styles.checkmateOverlay}
                  />
                )}

                {/* Rank coordinates */}
                {showRank && (
                  <Text
                    style={[
                      styles.coordinate,
                      flipped
                        ? styles.rankRight
                        : styles.rankLeft,
                    ]}
                  >
                    {8 - actualRow}
                  </Text>
                )}

                {/* File coordinates */}
                {showFile && (
                  <Text
                    style={[
                      styles.coordinate,
                      flipped
                        ? styles.fileTop
                        : styles.fileBottom,
                    ]}
                  >
                    {String.fromCharCode(97 + actualCol)}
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

  // Last move highlighting.
  lastMoveSquare: {
    backgroundColor: "#C8D98B",
  },

  lastMoveOverlay: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: "none",
  },

  lastMoveFromOverlay: {
    backgroundColor: "rgba(180, 210, 90, 0.30)",
  },

  lastMoveToOverlay: {
    backgroundColor: "rgba(130, 190, 70, 0.48)",
    borderWidth: 3,
    borderColor: "rgba(75, 125, 35, 0.75)",
  },

  // Selected square.
  selectedSquare: {
    backgroundColor: "#F7EC59",
  },

  // Checkmate square.
  checkmatedSquare: {
    backgroundColor: "rgba(168, 95, 95, 0.35)",
    borderWidth: 2,
    borderColor: "#A85F5F",
  },

  checkmateOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 4,
    borderColor: "#B71C1C",
    backgroundColor: "rgba(229, 57, 53, 0.30)",
  },

  // Legal moves.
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

  // Coordinates.
  coordinate: {
    position: "absolute",
    fontSize: 9,
    fontWeight: "800",
    color: "#302316",
    zIndex: 3,
  },

  rankLeft: {
    top: 2,
    left: 3,
  },

  rankRight: {
    bottom: 2,
    right: 3,
  },

  fileBottom: {
    bottom: 2,
    right: 3,
  },

  fileTop: {
    top: 2,
    left: 3,
  },
});
