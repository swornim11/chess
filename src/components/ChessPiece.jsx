
import React from "react";
import { Text, StyleSheet, View } from "react-native";

const pieceSymbols = {
  wk: "♔",
  wq: "♕",
  wr: "♖",
  wb: "♗",
  wn: "♘",
  wp: "♙",

  bk: "♚",
  bq: "♛",
  br: "♜",
  bb: "♝",
  bn: "♞",
  bp: "♟︎",
};

export default function ChessPiece({ piece }) {
  if (!piece) return null;

  const symbol = pieceSymbols[piece.color + piece.type];
  const isWhite = piece.color === "w";

  return (
    <View style={styles.container}>
      <Text
        allowFontScaling={false}
        style={[
          styles.piece,
          isWhite ? styles.whitePiece : styles.blackPiece,
        ]}
      >
        {symbol}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },

  piece: {
    fontSize: 42,
    fontFamily: "serif",
    fontWeight: "bold",
    textAlign: "center",
    includeFontPadding: false,
  },

  whitePiece: {
    color: "#FFFFFF",
    textShadowColor: "#454545",
    textShadowOffset: { width: 0.8, height: 0.8 },
    textShadowRadius: 0,
  },

  blackPiece: {
    color: "#252B35",
    textShadowColor: "#FFFFFF",
    textShadowOffset: { width: 0.6, height: 0.6 },
    textShadowRadius: 0,
  },
});
