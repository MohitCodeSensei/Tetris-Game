#include "game_controller.hpp"
#include <random>
#include <iostream>

GameController::GameController() {
    reset();
}

void GameController::reset() {
    board.reset();
    score = 0;
    level = 1;
    linesCleared = 0;
    dropTimer = 0.0f;
    status = GameStatus::PLAYING;

    // Pre-spawn two pieces
    nextPiece = std::make_unique<Piece>(static_cast<PieceType>(rand() % 7));
    spawnPiece();
}

void GameController::spawnPiece() {
    currentPiece = std::move(nextPiece);
    nextPiece = std::make_unique<Piece>(static_cast<PieceType>(rand() % 7));

    if (!board.isValidPosition(*currentPiece, 0, 0)) {
        status = GameStatus::GAME_OVER;
    }
}

void GameController::update(float deltaTime) {
    if (status != GameStatus::PLAYING) return;

    dropTimer += deltaTime;
    float dropInterval = 1.0f / level; // Simpler speed scaling

    if (dropTimer >= dropInterval) {
        if (board.isValidPosition(*currentPiece, 0, 1)) {
            currentPiece->move(0, 1);
        } else {
            lockAndClear();
        }
        dropTimer = 0.0f;
    }
}

void GameController::handleInput(const std::string& action) {
    if (action == "PAUSE") {
        if (status == GameStatus::PLAYING) {
            status = GameStatus::PAUSED;
        } else if (status == GameStatus::PAUSED) {
            status = GameStatus::PLAYING;
        }
        return;
    }

    if (status != GameStatus::PLAYING) return;

    if (action == "MOVE_LEFT") {
        if (board.isValidPosition(*currentPiece, -1, 0)) {
            currentPiece->move(-1, 0);
        }
    } else if (action == "MOVE_RIGHT") {
        if (board.isValidPosition(*currentPiece, 1, 0)) {
            currentPiece->move(1, 0);
        }
    } else if (action == "SOFT_DROP") {
        if (board.isValidPosition(*currentPiece, 0, 1)) {
            currentPiece->move(0, 1);
        }
    } else if (action == "HARD_DROP") {
        while (board.isValidPosition(*currentPiece, 0, 1)) {
            currentPiece->move(0, 1);
        }
        lockAndClear();
    } else if (action == "ROTATE_CW") {
        // Basic rotation check: we simulate rotation by creating a copy
        // Note: SRS rotation is more complex, but for now we do a simple check.
        Piece copy = *currentPiece;
        copy.rotate();
        if (board.isValidPosition(copy, 0, 0)) {
            currentPiece->rotate();
        }
    } else if (action == "ROTATE_CCW") {
        Piece copy = *currentPiece;
        copy.rotate(); copy.rotate(); copy.rotate();
        if (board.isValidPosition(copy, 0, 0)) {
            currentPiece->rotate();
            currentPiece->rotate();
            currentPiece->rotate();
        }
    }
}

void GameController::lockAndClear() {
    board.lockPiece(*currentPiece);
    int cleared = board.clearLines();

    if (cleared > 0) {
        linesCleared += cleared;
        score += [cleared] {
            if (cleared == 1) return 100;
            if (cleared == 2) return 300;
            if (cleared == 3) return 500;
            return 800;
        }();
        level = 1 + (linesCleared / 10);
    }

    spawnPiece();
}
