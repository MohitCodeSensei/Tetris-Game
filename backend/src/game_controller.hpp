#ifndef GAME_CONTROLLER_HPP
#define GAME_CONTROLLER_HPP

#include "game_board.hpp"
#include "piece.hpp"
#include <memory>
#include <string>

enum class GameStatus { PLAYING, PAUSED, GAME_OVER };

class GameController {
public:
    GameController();

    void update(float deltaTime);
    void handleInput(const std::string& action);

    const GameBoard& getBoard() const { return board; }
    const Piece& getCurrentPiece() const { return *currentPiece; }
    const Piece& getNextPiece() const { return *nextPiece; }
    int getScore() const { return score; }
    int getLevel() const { return level; }
    int getLines() const { return linesCleared; }
    GameStatus getStatus() const { return status; }

    void setStatus(GameStatus s) { status = s; }
    void reset();

private:
    GameBoard board;
    std::unique_ptr<Piece> currentPiece;
    std::unique_ptr<Piece> nextPiece;

    int score = 0;
    int level = 1;
    int linesCleared = 0;
    float dropTimer = 0.0f;
    GameStatus status = GameStatus::PLAYING;

    void spawnPiece();
    void lockAndClear();
};

#endif
