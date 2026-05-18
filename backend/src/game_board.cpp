#include "game_board.hpp"
#include <algorithm>

GameBoard::GameBoard() {
    reset();
}

void GameBoard::reset() {
    grid.assign(HEIGHT, std::vector<int>(WIDTH, 0));
}

bool GameBoard::isValidPosition(const Piece& piece, int dx, int dy, int rotation) const {
    // If rotation is specified, we need to check if the piece can rotate
    // For simplicity, we assume the piece is already rotated if rotation is -1
    // Otherwise, we'd need to simulate the rotation.

    auto blocks = piece.getBlocks();
    Point pos = piece.getPosition();

    for (const auto& b : blocks) {
        int nx = pos.x + b.x + dx;
        int ny = pos.y + b.y + dy;

        if (nx < 0 || nx >= WIDTH || ny >= HEIGHT) return false;
        if (ny >= 0 && grid[ny][nx] != 0) return false;
    }
    return true;
}

void GameBoard::lockPiece(const Piece& piece) {
    auto blocks = piece.getBlocks();
    Point pos = piece.getPosition();

    for (const auto& b : blocks) {
        int nx = pos.x + b.x;
        int ny = pos.y + b.y;
        if (ny >= 0 && ny < HEIGHT) {
            grid[ny][nx] = static_cast<int>(piece.getType()) + 1;
        }
    }
}

int GameBoard::clearLines() {
    int linesCleared = 0;
    for (int y = HEIGHT - 1; y >= 0; --y) {
        bool full = true;
        for (int x = 0; x < WIDTH; ++x) {
            if (grid[y][x] == 0) {
                full = false;
                break;
            }
        }

        if (full) {
            linesCleared++;
            // Move all rows above down
            for (int row = y; row > 0; --row) {
                grid[row] = grid[row - 1];
            }
            grid[0] = std::vector<int>(WIDTH, 0);
            y++; // Check the same row again
        }
    }
    return linesCleared;
}
