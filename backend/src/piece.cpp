#include "piece.hpp"
#include <map>

Piece::Piece(PieceType type) : type(type) {
    position = {3, 0};

    static std::map<PieceType, std::string> colors = {
        {PieceType::I, "cyan"},
        {PieceType::O, "yellow"},
        {PieceType::T, "purple"},
        {PieceType::S, "green"},
        {PieceType::Z, "red"},
        {PieceType::J, "blue"},
        {PieceType::L, "orange"}
    };
    color = colors[type];

    setInitialBlocks();
}

void Piece::setInitialBlocks() {
    // Define all 4 rotations for each piece type
    // Relative to position {x, y}
    static const std::map<PieceType, std::vector<std::vector<Point>>> allShapes = {
        {PieceType::I, {
            {{0, 1}, {1, 1}, {2, 1}, {3, 1}}, // 0
            {{2, 0}, {2, 1}, {2, 2}, {2, 3}}, // 1
            {{1, 0}, {1, 1}, {1, 2}, {1, 3}}, // 2 (Corrected for I-piece centered)
            {{0, 2}, {1, 2}, {2, 2}, {3, 2}}  // 3
        }},
        {PieceType::O, {
            {{0, 0}, {1, 0}, {0, 1}, {1, 1}},
            {{0, 0}, {1, 0}, {0, 1}, {1, 1}},
            {{0, 0}, {1, 0}, {0, 1}, {1, 1}},
            {{0, 0}, {1, 0}, {0, 1}, {1, 1}}
        }},
        {PieceType::T, {
            {{0, 1}, {1, 1}, {2, 1}, {1, 0}}, // 0
            {{1, 0}, {1, 1}, {1, 2}, {0, 1}}, // 1
            {{0, 0}, {1, 0}, {2, 0}, {1, 1}}, // 2
            {{1, 0}, {1, 1}, {1, 2}, {2, 1}}  // 3
        }},
        {PieceType::S, {
            {{0, 1}, {1, 1}, {1, 0}, {2, 0}}, // 0
            {{1, 0}, {1, 1}, {0, 1}, {0, 2}}, // 1
            {{0, 0}, {1, 0}, {1, 1}, {2, 1}}, // 2
            {{1, 0}, {1, 1}, {2, 1}, {2, 2}}  // 3
        }},
        {PieceType::Z, {
            {{0, 0}, {1, 0}, {1, 1}, {2, 1}}, // 0
            {{1, 0}, {1, 1}, {0, 1}, {0, 2}}, // 1
            {{0, 1}, {1, 1}, {1, 0}, {2, 0}}, // 2
            {{1, 0}, {1, 1}, {2, 1}, {2, 2}}  // 3
        }},
        {PieceType::J, {
            {{0, 0}, {0, 1}, {1, 1}, {2, 1}}, // 0
            {{1, 0}, {1, 1}, {1, 2}, {0, 2}}, // 1
            {{0, 0}, {1, 0}, {2, 0}, {2, 1}}, // 2
            {{1, 0}, {0, 0}, {0, 1}, {0, 2}}  // 3
        }},
        {PieceType::L, {
            {{2, 0}, {0, 1}, {1, 1}, {2, 1}}, // 0
            {{1, 0}, {1, 1}, {1, 2}, {2, 2}}, // 1
            {{0, 0}, {1, 0}, {2, 0}, {2, 1}}, // 2
            {{1, 0}, {0, 0}, {0, 1}, {0, 2}}  // 3
        }}
    };

    blocks = allShapes.at(type)[rotation];
}

void Piece::move(int dx, int dy) {
    position.x += dx;
    position.y += dy;
}

void Piece::rotate() {
    rotation = (rotation + 1) % 4;
    setInitialBlocks();
}

void Piece::updateBlocks() {
    // No longer needed with setInitialBlocks()
}
