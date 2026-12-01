
import { useAudioPlayer } from "expo-audio";

export default function useChessSounds() {
  const movePlayer = useAudioPlayer(
    require("../../assets/sounds/move.mp3")
  );

  const capturePlayer = useAudioPlayer(
    require("../../assets/sounds/capture.mp3")
  );

  const castlePlayer = useAudioPlayer(
    require("../../assets/sounds/castle.mp3")
  );

  const checkPlayer = useAudioPlayer(
    require("../../assets/sounds/check.mp3")
  );

  const checkmatePlayer = useAudioPlayer(
    require("../../assets/sounds/checkmate.mp3")
  );

  const promotionPlayer = useAudioPlayer(
    require("../../assets/sounds/promotion.mp3")
  );

  const newGamePlayer = useAudioPlayer(
    require("../../assets/sounds/new-game.mp3")
  );

  const undoPlayer = useAudioPlayer(
    require("../../assets/sounds/undo.mp3")
  );

  // Separate sound for entering PvP
  const pvpPlayer = useAudioPlayer(
    require("../../assets/sounds/pvp.mp3")
  );

  function play(player) {
    try {
      player.seekTo(0);
      player.play();
    } catch (error) {
      console.log("Sound playback error:", error);
    }
  }

  function playMove(move, chessGame) {
    if (chessGame.isCheckmate()) {
      play(checkmatePlayer);
    } else if (chessGame.isCheck()) {
      play(checkPlayer);
    } else if (move.promotion) {
      play(promotionPlayer);
    } else if (
      move.flags?.includes("k") ||
      move.flags?.includes("q")
    ) {
      play(castlePlayer);
    } else if (move.captured) {
      play(capturePlayer);
    } else {
      play(movePlayer);
    }
  }

  function playNewGame() {
    play(newGamePlayer);
  }

  function playUndo() {
    play(undoPlayer);
  }

  function playPvp() {
    play(pvpPlayer);
  }

  return {
    playMove,
    playNewGame,
    playUndo,
    playPvp,
  };
}
