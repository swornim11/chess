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
          {
            color: isWhite ? "#FFFFFF" : "#000000",
            textShadowColor: isWhite ? "#302316" : "#E5D7C2",
          },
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
    fontSize: 38,
    fontFamily: "serif",
    fontWeight: "bold",
    textShadowOffset: {
      width: 1,
      height: 2,
    },
    textShadowRadius: 2,
  },
});