
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Chess } from "chess.js";
import Stockfish from "dawikk-stockfish";
import ChessBoard from "../components/ChessBoard";

const modes = [
  {
    id: "easy",
    title: "Easy",
    subtitle: "Perfect for beginners",
    description: "The AI makes random legal moves.",
    icon: "♟",
    color: "#6B9B70",
  },
  {
    id: "medium",
    title: "Medium",
    subtitle: "A balanced challenge",
    description: "The AI considers captures and piece values.",
    icon: "♞",
    color: "#6488B5",
  },
  {
    id: "hard",
    title: "Hard",
    subtitle: "For experienced players",
    description: "Powered by Stockfish engine.",
    icon: "♜",
    color: "#B58A4D",
  },
  {
    id: "extreme",
    title: "Extreme",
    subtitle: "The ultimate challenge",
    description: "Deeper Stockfish searches for stronger moves.",
    icon: "♛",
    color: "#B56B6B",
  },
];

const pieceValues = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Scores positions from the AI's perspective.
function evaluatePosition(chess, aiColor) {
  if (chess.isCheckmate()) {
    return chess.turn() === aiColor ? -100000 : 100000;
  }

  if (chess.isDraw()) return 0;

  let score = 0;
  const board = chess.board();

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (!piece) continue;

      let value = pieceValues[piece.type];

      const centerDistance =
        Math.abs(3.5 - col) + Math.abs(3.5 - row);

      if (piece.type !== "k") {
        value += Math.max(0, 4 - centerDistance) * 5;
      }

      score += piece.color === aiColor ? value : -value;
    }
  }

  return score;
}

function minimax(chess, depth, alpha, beta, aiColor) {
  if (depth === 0 || chess.isGameOver()) {
    return evaluatePosition(chess, aiColor);
  }

  const moves = chess.moves({ verbose: true });
  const maximizing = chess.turn() === aiColor;

  if (maximizing) {
    let best = -Infinity;

    for (const move of moves) {
      chess.move({
        from: move.from,
        to: move.to,
        promotion: move.promotion,
      });

      const score = minimax(
        chess,
        depth - 1,
        alpha,
        beta,
        aiColor
      );

      chess.undo();

      best = Math.max(best, score);
      alpha = Math.max(alpha, best);

      if (beta <= alpha) break;
    }

    return best;
  }

  let best = Infinity;

  for (const move of moves) {
    chess.move({
      from: move.from,
      to: move.to,
      promotion: move.promotion,
    });

    const score = minimax(
      chess,
      depth - 1,
      alpha,
      beta,
      aiColor
    );

    chess.undo();

    best = Math.min(best, score);
    beta = Math.min(beta, best);

    if (beta <= alpha) break;
  }

  return best;
}

// Easy and Medium AI.
function getSimpleAIMove(chess, difficulty, aiColor) {
  const moves = chess.moves({ verbose: true });

  if (moves.length === 0) return null;

  if (difficulty === "easy") {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  const scoredMoves = moves.map((move) => {
    const copy = new Chess(chess.fen());

    copy.move({
      from: move.from,
      to: move.to,
      promotion: move.promotion,
    });

    return {
      move,
      score: evaluatePosition(copy, aiColor) + Math.random() * 100,
    };
  });

  scoredMoves.sort((a, b) => b.score - a.score);

  const choices = scoredMoves.slice(
    0,
    Math.min(3, scoredMoves.length)
  );

  return choices[Math.floor(Math.random() * choices.length)].move;
}

// Built-in fallback if Stockfish is unavailable.
function getFallbackMove(chess, difficulty, aiColor) {
  const moves = chess.moves({ verbose: true });

  if (moves.length === 0) return null;

  const depth = difficulty === "hard" ? 2 : 3;

  let bestMove = null;
  let bestScore = -Infinity;
  let alpha = -Infinity;
  const beta = Infinity;

  for (const move of moves) {
    const copy = new Chess(chess.fen());

    copy.move({
      from: move.from,
      to: move.to,
      promotion: move.promotion,
    });

    const score = minimax(
      copy,
      depth - 1,
      alpha,
      beta,
      aiColor
    );

    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }

    alpha = Math.max(alpha, bestScore);
  }

  return bestMove;
}

export default function AI() {
  const gameRef = useRef(new Chess());
  const aiTimer = useRef(null);

  const playerColorRef = useRef("w");
  const generationRef = useRef(0);
  const enginePendingRef = useRef(null);
  const engineReadyRef = useRef(false);

  const [screen, setScreen] = useState("modes");
  const [difficulty, setDifficulty] = useState("easy");
  const [darkMode, setDarkMode] = useState(false);

  const [playerColor, setPlayerColor] = useState("w");
  const [fen, setFen] = useState(gameRef.current.fen());
  const [selected, setSelected] = useState(null);
  const [legalTargets, setLegalTargets] = useState([]);
  const [promotionMoves, setPromotionMoves] = useState([]);
  const [aiThinking, setAiThinking] = useState(false);

  const [message, setMessage] = useState("Your turn — White plays first.");

  const game = gameRef.current;
  const aiColor = playerColor === "w" ? "b" : "w";

  const colors = darkMode
    ? {
        background: "#171512",
        card: "#28231D",
        accent: "#C69B58",
        text: "#F5EBD9",
        secondary: "#B6A68F",
        border: "#44392B",
      }
    : {
        background: "#F5EFE3",
        card: "#FFFCF5",
        accent: "#795333",
        text: "#302316",
        secondary: "#88765F",
        border: "#E5D7C2",
      };

  const isGameOver = game.isGameOver();

  const checkmatedKingSquare = game.isCheck()
    ? game
        .board()
        .flat()
        .find(
          (piece) =>
            piece &&
            piece.type === "k" &&
            piece.color === game.turn()
        )?.square
    : null;

  function updateGame() {
    setFen(gameRef.current.fen());
    setSelected(null);
    setLegalTargets([]);
    setPromotionMoves([]);
  }

  function stopPendingAI() {
    generationRef.current += 1;
    enginePendingRef.current = null;

    if (aiTimer.current) {
      clearTimeout(aiTimer.current);
      aiTimer.current = null;
    }

    Stockfish.stopAnalysis().catch(() => {});
    setAiThinking(false);
  }

  async function startNewGame(mode) {
    stopPendingAI();

    let savedSide = "white";

    try {
      const saved = await AsyncStorage.getItem("aiPlaySide");

      if (["white", "black", "random"].includes(saved)) {
        savedSide = saved;
      }
    } catch (error) {
      console.log("Could not load player colour:", error);
    }

    const chosenSide =
      savedSide === "random"
        ? Math.random() < 0.5
          ? "white"
          : "black"
        : savedSide;

    const newPlayerColor = chosenSide === "white" ? "w" : "b";

    playerColorRef.current = newPlayerColor;
    setPlayerColor(newPlayerColor);

    gameRef.current = new Chess();

    setDifficulty(mode);
    setScreen("game");
    setSelected(null);
    setLegalTargets([]);
    setPromotionMoves([]);
    setAiThinking(false);
    setFen(gameRef.current.fen());

    if (newPlayerColor === "b") {
      setMessage("AI plays White — AI is thinking...");
    } else {
      setMessage("Your turn — White plays first.");
    }
  }

  function startGame(mode) {
    startNewGame(mode);
  }

  function restartGame() {
    startNewGame(difficulty);
  }

  function returnToModes() {
    stopPendingAI();

    setSelected(null);
    setLegalTargets([]);
    setPromotionMoves([]);
    setScreen("modes");
  }

  function makePlayerMove(move) {
    try {
      game.move({
        from: move.from,
        to: move.to,
        promotion: move.promotion || "q",
      });

      updateGame();

      if (game.isCheckmate()) {
        setMessage("Checkmate! You win!");
      } else if (game.isDraw()) {
        setMessage("Game drawn!");
      } else if (game.isCheck()) {
        setMessage("Check! AI king is under attack.");
      } else {
        setMessage("AI is thinking...");
      }
    } catch (error) {
      setMessage("Invalid move. Please try again.");
    }
  }

  function handleSquarePress(square) {
    if (
      screen !== "game" ||
      game.isGameOver() ||
      game.turn() !== playerColor ||
      aiThinking ||
      promotionMoves.length > 0
    ) {
      return;
    }

    const piece = game.get(square);

    if (selected) {
      const moves = game.moves({
        square: selected,
        verbose: true,
      });

      const matchingMoves = moves.filter(
        (move) => move.to === square
      );

      if (matchingMoves.length > 0) {
        if (matchingMoves.some((move) => move.promotion)) {
          setPromotionMoves(matchingMoves);
          return;
        }

        makePlayerMove(matchingMoves[0]);
        return;
      }
    }

    if (piece && piece.color === playerColor) {
      const moves = game.moves({
        square,
        verbose: true,
      });

      setSelected(square);
      setLegalTargets(moves.map((move) => move.to));
    } else {
      setSelected(null);
      setLegalTargets([]);
    }
  }

  function choosePromotion(move) {
    makePlayerMove(move);
  }

  function applyAIMove(move, expectedGeneration) {
    if (generationRef.current !== expectedGeneration) return;

    const currentGame = gameRef.current;

    if (
      currentGame.isGameOver() ||
      currentGame.turn() === playerColorRef.current
    ) {
      setAiThinking(false);
      return;
    }

    if (!move) {
      setAiThinking(false);
      setMessage("AI could not find a move. Please restart.");
      return;
    }

    try {
      currentGame.move({
        from: move.from,
        to: move.to,
        promotion: move.promotion || "q",
      });

      setFen(currentGame.fen());
      setSelected(null);
      setLegalTargets([]);
      setPromotionMoves([]);

      if (currentGame.isCheckmate()) {
        setMessage("Checkmate! AI wins!");
      } else if (currentGame.isDraw()) {
        setMessage("Game drawn!");
      } else if (currentGame.isCheck()) {
        setMessage("Check! Your king is under attack.");
      } else {
        setMessage("Your turn!");
      }
    } catch (error) {
      console.log("AI move error:", error);
      setMessage("AI move failed. Please restart the game.");
    }

    setAiThinking(false);
  }

  // Register the Stockfish best-move listener once.
  useEffect(() => {
    const unsubscribe = Stockfish.addBestMoveListener((data) => {
      const pending = enginePendingRef.current;

      if (!pending || !data?.move) return;

      enginePendingRef.current = null;

      if (generationRef.current !== pending.generation) return;

      const uciMove = data.move;

      if (uciMove === "(none)" || uciMove === "0000") {
        setAiThinking(false);
        setMessage("AI could not find a move.");
        return;
      }

      const move = {
        from: uciMove.slice(0, 2),
        to: uciMove.slice(2, 4),
        promotion: uciMove[4] || "q",
      };

      const currentGame = gameRef.current;

      if (
        currentGame.fen() !== pending.fen ||
        currentGame.turn() !== pending.aiColor
      ) {
        setAiThinking(false);
        return;
      }

      applyAIMove(move, pending.generation);
    });

    return () => {
      unsubscribe();
      enginePendingRef.current = null;
      Stockfish.stopAnalysis().catch(() => {});
    };
  }, []);

  // AI automatically moves whenever it is the AI's turn.
  useEffect(() => {
    if (
      screen !== "game" ||
      game.isGameOver() ||
      game.turn() !== aiColor ||
      promotionMoves.length > 0
    ) {
      return;
    }

    const currentGeneration = generationRef.current;
    const currentFen = game.fen();

    setAiThinking(true);

    if (difficulty === "easy" || difficulty === "medium") {
      aiTimer.current = setTimeout(() => {
        if (generationRef.current !== currentGeneration) return;

        const aiMove = getSimpleAIMove(
          gameRef.current,
          difficulty,
          aiColor
        );

        applyAIMove(aiMove, currentGeneration);
      }, 500);

      return () => {
        if (aiTimer.current) clearTimeout(aiTimer.current);
      };
    }

    async function runStockfish() {
      try {
        const available = await Stockfish.isEngineAvailable();

        if (!available) {
          throw new Error("Stockfish engine is not available.");
        }

        if (generationRef.current !== currentGeneration) return;

        if (!engineReadyRef.current) {
          const initialized = await Stockfish.init();

          if (!initialized) {
            throw new Error("Stockfish initialization failed.");
          }

          engineReadyRef.current = true;
        }

        if (generationRef.current !== currentGeneration) return;

        enginePendingRef.current = {
          generation: currentGeneration,
          fen: currentFen,
          aiColor,
        };

        const moveTime = difficulty === "hard" ? 1500 : 4000;
        const depth = difficulty === "hard" ? 12 : 18;

        await Stockfish.getComputerMove(
          currentFen,
          moveTime,
          depth
        );
      } catch (error) {
        console.log("Stockfish error:", error);

        if (generationRef.current !== currentGeneration) return;

        enginePendingRef.current = null;

        // Use the built-in search if Stockfish cannot start.
        const fallbackMove = getFallbackMove(
          gameRef.current,
          difficulty,
          aiColor
        );

        setMessage("Stockfish unavailable — using backup AI.");

        applyAIMove(fallbackMove, currentGeneration);
      }
    }

    runStockfish();

    return () => {
      if (generationRef.current === currentGeneration) {
        enginePendingRef.current = null;
        Stockfish.stopAnalysis().catch(() => {});
      }
    };
  }, [fen, screen, difficulty, aiColor, promotionMoves.length]);

  const currentMode = modes.find(
    (mode) => mode.id === difficulty
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.heading, { color: colors.text }]}>
            {screen === "modes" ? "Play vs AI" : "Chess vs AI"}
          </Text>

          <Text style={[styles.subtitle, { color: colors.secondary }]}>
            {screen === "modes"
              ? "Choose your difficulty level"
              : `${currentMode?.title} difficulty`}
          </Text>
        </View>

        <Pressable
          onPress={() => setDarkMode(!darkMode)}
          style={[
            styles.themeButton,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <Text style={{ fontSize: 21 }}>
            {darkMode ? "☀️" : "🌙"}
          </Text>
        </Pressable>
      </View>

      {/* Difficulty selection */}
      {screen === "modes" && (
        <View style={styles.modesContainer}>
          {modes.map((mode) => (
            <Pressable
              key={mode.id}
              onPress={() => startGame(mode.id)}
              style={({ pressed }) => [
                styles.card,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <View
                style={[
                  styles.iconContainer,
                  { backgroundColor: mode.color + "20" },
                ]}
              >
                <Text style={[styles.icon, { color: mode.color }]}>
                  {mode.icon}
                </Text>
              </View>

              <View style={styles.cardContent}>
                <Text style={[styles.title, { color: colors.text }]}>
                  {mode.title}
                </Text>

                <Text style={[styles.cardSubtitle, { color: mode.color }]}>
                  {mode.subtitle}
                </Text>

                <Text style={[styles.description, { color: colors.secondary }]}>
                  {mode.description}
                </Text>
              </View>

              <Text style={[styles.arrow, { color: colors.secondary }]}>
                ›
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      {/* Chess game */}
      {screen === "game" && (
        <View style={styles.gameContainer}>
          <View
            style={[
              styles.infoCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={[styles.playerName, { color: colors.text }]}>
              {aiColor === "b" ? "♚ AI — Black" : "♔ AI — White"}
            </Text>

            <Text style={[styles.playerName, { color: colors.text }]}>
              {playerColor === "w" ? "♔ You — White" : "♚ You — Black"}
            </Text>
          </View>

          <View style={styles.boardContainer}>
            <ChessBoard
              board={game.board()}
              selected={selected}
              legalTargets={legalTargets}
              onSquarePress={handleSquarePress}
              checkmatedKingSquare={checkmatedKingSquare}
            />
          </View>

          <View
            style={[
              styles.statusCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            {aiThinking && (
              <ActivityIndicator
                size="small"
                color={colors.accent}
                style={{ marginBottom: 8 }}
              />
            )}

            <Text style={[styles.statusText, { color: colors.text }]}>
              {aiThinking ? "AI is thinking..." : message}
            </Text>

            {game.isCheckmate() && (
              <Text style={[styles.resultText, { color: colors.accent }]}>
                {game.turn() === playerColor ? "AI wins!" : "You win!"}
              </Text>
            )}

            {game.isDraw() && (
              <Text style={[styles.resultText, { color: colors.accent }]}>
                Draw!
              </Text>
            )}
          </View>

          {/* Promotion chooser */}
          {promotionMoves.length > 0 && (
            <View style={styles.promotionContainer}>
              <Text style={[styles.promotionTitle, { color: colors.text }]}>
                Choose promotion piece
              </Text>

              <View style={styles.promotionButtons}>
                {[
                  ["q", "Queen"],
                  ["r", "Rook"],
                  ["b", "Bishop"],
                  ["n", "Knight"],
                ].map(([type, label]) => {
                  const move = promotionMoves.find(
                    (item) => item.promotion === type
                  );

                  return (
                    <Pressable
                      key={type}
                      disabled={!move}
                      onPress={() => choosePromotion(move)}
                      style={[
                        styles.promotionButton,
                        {
                          backgroundColor: colors.card,
                          borderColor: colors.border,
                          opacity: move ? 1 : 0.3,
                        },
                      ]}
                    >
                      <Text style={[styles.promotionText, { color: colors.text }]}>
                        {label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Pressable
                onPress={() => setPromotionMoves([])}
                style={styles.cancelButton}
              >
                <Text style={{ color: colors.secondary }}>Cancel</Text>
              </Pressable>
            </View>
          )}

          {/* Game controls */}
          <View style={styles.controls}>
            <Pressable
              onPress={restartGame}
              style={[styles.controlButton, { backgroundColor: colors.accent }]}
            >
              <Text style={styles.controlText}>Restart</Text>
            </Pressable>

            <Pressable
              onPress={returnToModes}
              style={[
                styles.controlButton,
                {
                  backgroundColor: colors.card,
                  borderWidth: 1,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.controlText, { color: colors.text }]}>
                Change Mode
              </Text>
            </Pressable>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 18,
    paddingTop: 30,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },
  heading: {
    fontSize: 29,
    fontWeight: "bold",
    marginBottom: 7,
  },
  subtitle: {
    fontSize: 15,
  },
  themeButton: {
    width: 44,
    height: 44,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
  modesContainer: {
    gap: 16,
  },
  card: {
    minHeight: 115,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  iconContainer: {
    width: 58,
    height: 58,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 15,
  },
  icon: {
    fontSize: 35,
  },
  cardContent: {
    flex: 1,
  },
  title: {
    fontSize: 19,
    fontWeight: "bold",
    marginBottom: 3,
  },
  cardSubtitle: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 5,
  },
  description: {
    fontSize: 12,
    lineHeight: 17,
  },
  arrow: {
    fontSize: 30,
    marginLeft: 8,
  },
  gameContainer: {
    gap: 16,
    alignItems: "center",
  },
  infoCard: {
    width: "100%",
    borderRadius: 13,
    borderWidth: 1,
    padding: 13,
    gap: 9,
  },
  playerName: {
    fontSize: 15,
    fontWeight: "600",
  },
  boardContainer: {
    width: "100%",
    alignItems: "center",
  },
  statusCard: {
    width: "100%",
    borderWidth: 1,
    borderRadius: 13,
    padding: 15,
    alignItems: "center",
  },
  statusText: {
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
  },
  resultText: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 8,
  },
  controls: {
    width: "100%",
    flexDirection: "row",
    gap: 12,
  },
  controlButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  controlText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 14,
  },
  promotionContainer: {
    width: "100%",
    alignItems: "center",
    gap: 12,
  },
  promotionTitle: {
    fontSize: 16,
    fontWeight: "bold",
  },
  promotionButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
  },
  promotionButton: {
    paddingVertical: 10,
    paddingHorizontal: 13,
    borderRadius: 10,
    borderWidth: 1,
  },
  promotionText: {
    fontSize: 13,
    fontWeight: "600",
  },
  cancelButton: {
    padding: 8,
  },
});
