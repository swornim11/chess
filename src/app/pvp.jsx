
import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Modal,
} from "react-native";

import { useRouter } from "expo-router";
import { Chess } from "chess.js";

import ChessPiece from "../components/ChessPiece";
import ChessBoard from "../components/ChessBoard";
import WinnerPopup from "../components/WinnerPopup";
import useChessSounds from "../components/useChessSounds";

const INITIAL_FEN =
  "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export default function PvP() {
  const router = useRouter();
  const sounds = useChessSounds();

  // Play PvP sound whenever this screen opens
  useEffect(() => {
    sounds.playPvp();
  }, []);

  const [fen, setFen] = useState(INITIAL_FEN);

  const [selected, setSelected] = useState(null);
  const [legalTargets, setLegalTargets] = useState([]);

  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const [winner, setWinner] = useState("");
  const [darkMode, setDarkMode] = useState(false);

  const [pendingPromotion, setPendingPromotion] = useState(null);

  // Winner popup states
  const [winnerPopupVisible, setWinnerPopupVisible] = useState(false);
  const [winnerName, setWinnerName] = useState("");
  const [winnerReason, setWinnerReason] = useState("");

  const [clocks, setClocks] = useState({
    white: 600,
    black: 600,
  });

  const game = new Chess(fen);

  const turn = game.turn() === "w" ? "white" : "black";

  // Find the checkmated king's square
  const checkmatedKingSquare = game.isCheck()
    ? game.board()
        .flat()
        .find(
          (piece) =>
            piece &&
            piece.type === "k" &&
            piece.color === game.turn()
        )?.square
    : null;

  const isRunning =
    started && !paused && !gameOver && !pendingPromotion;

  // Theme colors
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

  // Show winner popup
  const showGameResult = (currentGame, timeoutWinner = null) => {
    let resultWinner = "Draw";
    let reason = "Game ended in a draw!";

    if (timeoutWinner) {
      resultWinner = timeoutWinner;
      reason = "Opponent's time ran out!";
    } else if (currentGame.isCheckmate()) {
      resultWinner =
        currentGame.turn() === "w" ? "Black" : "White";

      reason = "Checkmate!";
    } else if (currentGame.isStalemate()) {
      reason = "Stalemate!";
    } else if (currentGame.isInsufficientMaterial()) {
      reason = "Insufficient material!";
    } else if (currentGame.isThreefoldRepetition()) {
      reason = "Threefold repetition!";
    } else if (currentGame.isDraw()) {
      reason = "Draw!";
    }

    setWinner(resultWinner);
    setWinnerName(resultWinner);
    setWinnerReason(reason);

    setGameOver(true);
    setPaused(false);
    setWinnerPopupVisible(true);
  };

  // Chess clock
  useEffect(() => {
    if (!isRunning) return;

    const timer = setInterval(() => {
      setClocks((previous) => ({
        ...previous,
        [turn]: Math.max(0, previous[turn] - 1),
      }));
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, turn]);

  // Detect timeout
  useEffect(() => {
    if (!started || gameOver) return;

    if (clocks.white === 0) {
      showGameResult(null, "Black");
    } else if (clocks.black === 0) {
      showGameResult(null, "White");
    }
  }, [clocks, started, gameOver]);

  // Detect checkmate and draws
  useEffect(() => {
    const currentGame = new Chess(fen);

    if (currentGame.isGameOver() && !gameOver) {
      showGameResult(currentGame);
    }
  }, [fen, gameOver]);

  // Format clock
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return (
      String(minutes).padStart(2, "0") +
      ":" +
      String(remainingSeconds).padStart(2, "0")
    );
  };

  // Reset game
  const resetGame = () => {
    sounds.playNewGame();

    setFen(INITIAL_FEN);

    setSelected(null);
    setLegalTargets([]);

    setStarted(false);
    setPaused(false);
    setGameOver(false);

    setWinner("");
    setPendingPromotion(null);

    setWinnerPopupVisible(false);
    setWinnerName("");
    setWinnerReason("");

    setClocks({
      white: 600,
      black: 600,
    });
  };

  // Complete a move
  const makeMove = (from, to, promotion) => {
    const currentGame = new Chess(fen);

    try {
      const playedMove = currentGame.move({
        from,
        to,
        ...(promotion ? { promotion } : {}),
      });

      sounds.playMove(playedMove, currentGame);

      setFen(currentGame.fen());
      setSelected(null);
      setLegalTargets([]);
      setPendingPromotion(null);
    } catch (error) {
      setSelected(null);
      setLegalTargets([]);
      setPendingPromotion(null);
    }
  };

  // Handle board taps
  const handleSquarePress = (square) => {
    if (!isRunning || pendingPromotion) return;

    const currentGame = new Chess(fen);
    const piece = currentGame.get(square);

    // Move selected piece
    if (selected && legalTargets.includes(square)) {
      const movingPiece = currentGame.get(selected);

      // Pawn promotion
      if (
        movingPiece?.type === "p" &&
        (square[1] === "8" || square[1] === "1")
      ) {
        setPendingPromotion({
          from: selected,
          to: square,
        });

        return;
      }

      makeMove(selected, square);
      return;
    }

    // Select current player's piece
    if (piece && piece.color === currentGame.turn()) {
      const moves = currentGame.moves({
        square,
        verbose: true,
      });

      setSelected(square);
      setLegalTargets(moves.map((move) => move.to));
    } else {
      setSelected(null);
      setLegalTargets([]);
    }
  };

  // Complete pawn promotion
  const completePromotion = (pieceType) => {
    if (!pendingPromotion) return;

    makeMove(
      pendingPromotion.from,
      pendingPromotion.to,
      pieceType
    );
  };

  // Render player clock
  const renderPlayer = (player) => {
    const isWhite = player === "white";
    const active = turn === player && isRunning;

    return (
      <View
        style={[
          styles.playerCard,
          {
            backgroundColor: colors.card,
            borderColor: active
              ? colors.primary
              : colors.border,
          },
          active && styles.activePlayer,
        ]}
      >
        <View>
          <Text
            style={[
              styles.playerName,
              { color: colors.text },
            ]}
          >
            {isWhite ? "♔  WHITE" : "♚  BLACK"}
          </Text>

          <Text
            style={[
              styles.playerLabel,
              { color: colors.secondary },
            ]}
          >
            {isWhite ? "PLAYER 1" : "PLAYER 2"}
          </Text>
        </View>

        <Text
          style={[
            styles.clock,
            {
              color: active ? colors.primary : colors.text,
            },
          ]}
        >
          {formatTime(clocks[player])}
        </Text>
      </View>
    );
  };

  // Render chessboard
  const renderBoard = () => {
    return (
      <ChessBoard
        board={game.board()}
        selected={selected}
        legalTargets={legalTargets}
        onSquarePress={handleSquarePress}
        checkmatedKingSquare={checkmatedKingSquare}
      />
    );
  };

  // Game status
  const statusText = () => {
    if (gameOver) {
      return winner === "Draw"
        ? "Game ended in a draw."
        : `${winner} wins the game!`;
    }

    if (!started) return "Ready to play";

    if (paused) return "Game paused";

    if (pendingPromotion) return "Choose your promotion piece";

    return turn === "white"
      ? "White to move"
      : "Black to move";
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <StatusBar
        barStyle={darkMode ? "light-content" : "dark-content"}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text
              style={[
                styles.backButton,
                { color: colors.primary },
              ]}
            >
              ← Back
            </Text>
          </TouchableOpacity>

          <Text
            style={[
              styles.headerTitle,
              { color: colors.text },
            ]}
          >
            CHESS MATCH
          </Text>

          <TouchableOpacity
            onPress={() => setDarkMode(!darkMode)}
          >
            <Text style={styles.themeButton}>
              {darkMode ? "☀" : "☾"}
            </Text>
          </TouchableOpacity>
        </View>

        <Text
          style={[
            styles.subtitle,
            { color: colors.secondary },
          ]}
        >
          TWO PLAYERS · ONE DEVICE
        </Text>

        {/* Black player */}
        {renderPlayer("black")}

        {/* Chessboard */}
        <View style={styles.boardContainer}>
          {renderBoard()}
        </View>

        {/* White player */}
        {renderPlayer("white")}

        {/* Game status */}
        <View
          style={[
            styles.statusCard,
            { backgroundColor: colors.card },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              { color: colors.primary },
            ]}
          >
            {statusText()}
          </Text>

          {game.isCheck() && !gameOver && (
            <Text
              style={[
                styles.checkText,
                { color: colors.secondary },
              ]}
            >
              CHECK!
            </Text>
          )}

          {!started && (
            <Text
              style={[
                styles.helperText,
                { color: colors.secondary },
              ]}
            >
              Press Start Game when both players are ready.
            </Text>
          )}
        </View>

        {/* Game controls */}
        <View style={styles.controls}>
          {!started ? (
            <TouchableOpacity
              style={[
                styles.mainButton,
                { backgroundColor: colors.primary },
              ]}
              onPress={() => {
                sounds.playNewGame();
                setStarted(true);
                setPaused(false);
              }}
            >
              <Text style={styles.mainButtonText}>
                ▶  Start Game
              </Text>
            </TouchableOpacity>
          ) : !gameOver ? (
            <TouchableOpacity
              style={[
                styles.mainButton,
                { backgroundColor: colors.primary },
              ]}
              onPress={() => setPaused(!paused)}
            >
              <Text style={styles.mainButtonText}>
                {paused
                  ? "▶  Resume Game"
                  : "Ⅱ  Pause Game"}
              </Text>
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity
            style={[
              styles.secondaryButton,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
            onPress={resetGame}
          >
            <Text
              style={[
                styles.secondaryButtonText,
                { color: colors.text },
              ]}
            >
              ↻  Restart
            </Text>
          </TouchableOpacity>
        </View>

        <Text
          style={[
            styles.footer,
            { color: colors.secondary },
          ]}
        >
          EVERY MOVE MATTERS
        </Text>
      </ScrollView>

      {/* Pawn promotion modal */}
      <Modal
        visible={!!pendingPromotion}
        transparent
        animationType="fade"
        onRequestClose={() => {}}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.promotionCard,
              { backgroundColor: colors.card },
            ]}
          >
            <Text
              style={[
                styles.promotionTitle,
                { color: colors.text },
              ]}
            >
              Choose Your Piece
            </Text>

            <Text
              style={[
                styles.promotionSubtitle,
                { color: colors.secondary },
              ]}
            >
              Your pawn reached the opposite end!
            </Text>

            <View style={styles.promotionOptions}>
              {[
                { name: "Queen", value: "q" },
                { name: "Rook", value: "r" },
                { name: "Bishop", value: "b" },
                { name: "Knight", value: "n" },
              ].map((item) => (
                <TouchableOpacity
                  key={item.value}
                  style={[
                    styles.promotionOption,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() =>
                    completePromotion(item.value)
                  }
                >
                  <ChessPiece
                    piece={{
                      type: item.value,
                      color: game.turn(),
                    }}
                  />

                  <Text
                    style={[
                      styles.promotionName,
                      { color: colors.text },
                    ]}
                  >
                    {item.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {/* Winner Popup */}
      <WinnerPopup
        visible={winnerPopupVisible}
        winner={winnerName}
        reason={winnerReason}
        onNewGame={resetGame}
        onViewBoard={() => setWinnerPopupVisible(false)}
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 30,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  backButton: {
    fontSize: 15,
    fontWeight: "600",
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 2,
  },

  themeButton: {
    fontSize: 25,
    color: "#C69B58",
  },

  subtitle: {
    textAlign: "center",
    fontSize: 11,
    letterSpacing: 2,
    marginBottom: 18,
  },

  playerCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    marginVertical: 7,
    borderWidth: 1,
  },

  activePlayer: {
    borderWidth: 2,
  },

  playerName: {
    fontSize: 15,
    fontWeight: "800",
  },

  playerLabel: {
    fontSize: 10,
    letterSpacing: 1.5,
    marginTop: 4,
  },

  clock: {
    fontSize: 27,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },

  boardContainer: {
    width: "100%",
    aspectRatio: 1,
    marginVertical: 12,
    borderWidth: 4,
    borderColor: "#795333",
    borderRadius: 3,
    overflow: "hidden",
  },

  statusCard: {
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },

  statusText: {
    fontSize: 16,
    fontWeight: "800",
  },

  checkText: {
    fontWeight: "800",
    marginTop: 5,
  },

  helperText: {
    fontSize: 12,
    marginTop: 6,
    textAlign: "center",
  },

  controls: {
    flexDirection: "row",
    gap: 10,
    marginTop: 15,
  },

  mainButton: {
    flex: 1,
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  mainButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },

  secondaryButton: {
    flex: 1,
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },

  secondaryButtonText: {
    fontSize: 14,
    fontWeight: "700",
  },

  footer: {
    textAlign: "center",
    fontSize: 10,
    letterSpacing: 3,
    marginTop: 25,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  promotionCard: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 20,
    padding: 22,
    alignItems: "center",
  },

  promotionTitle: {
    fontSize: 22,
    fontWeight: "800",
  },

  promotionSubtitle: {
    fontSize: 13,
    marginTop: 8,
    marginBottom: 22,
    textAlign: "center",
  },

  promotionOptions: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    gap: 8,
  },

  promotionOption: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },

  promotionName: {
    fontSize: 11,
    fontWeight: "700",
    marginTop: 8,
  },
});
