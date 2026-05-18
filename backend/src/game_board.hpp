#ifndef GAME_BOARD_HPP
#define GAME_BOARD_HPP

#include <vector>
#include "piece.hpp"

class GameBoard {
public:
    GameBoard();

    bool isValidPosition(const Piece& piece, int dx, int dy, int rotation = -1) const;
    void lockPiece(const Piece& piece);
    int clearLines();

    const std::vector<std::vector<int>>& getGrid() const { return grid; }
    void reset();

private:
    std::vector<std::vector<int>> grid;
    static constexpr int WIDTH = 10;
    static constexpr int HEIGHT = 20;
};

#endif
