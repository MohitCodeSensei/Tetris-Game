#ifndef PIECE_HPP
#define PIECE_HPP

#include <vector>
#include <string>

enum class PieceType { I, O, T, S, Z, J, L };

struct Point {
    int x, y;
};

class Piece {
public:
    Piece(PieceType type);

    void rotate();
    void move(int dx, int dy);

    const std::vector<Point>& getBlocks() const { return blocks; }
    Point getPosition() const { return position; }

    // Get absolute coordinates of blocks
    std::vector<Point> getAbsoluteBlocks() const {
        std::vector<Point> absBlocks;
        for (const auto& b : blocks) {
            absBlocks.push_back({position.x + b.x, position.y + b.y});
        }
        return absBlocks;
    }

    std::string getColor() const { return color; }
    PieceType getType() const { return type; }

private:
    PieceType type;
    Point position;
    int rotation = 0; // 0: 0deg, 1: 90deg, 2: 180deg, 3: 270deg
    std::string color;
    std::vector<Point> blocks;

    void updateBlocks();
    void setInitialBlocks();
};

#endif
