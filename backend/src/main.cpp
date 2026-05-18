#include "crow.h"
#include "game_controller.hpp"
#include <nlohmann/json.hpp>
#include <chrono>
#include <thread>
#include <mutex>
#include <unordered_set>

using json = nlohmann::json;

std::mutex gameMutex;
GameController game;

std::mutex connectionsMutex;
std::unordered_set<crow::websocket::connection*> connections;

// Define to_json for Point struct so nlohmann::json can serialize it
void to_json(json& j, const Point& p) {
    j = json{{"x", p.x}, {"y", p.y}};
}

void broadcastGameState(crow::websocket::connection& conn) {
    try {
        std::lock_guard<std::mutex> lock(gameMutex);

        json state;
        state["type"] = "GAME_STATE";

        auto grid = game.getBoard().getGrid();
        state["payload"]["board"] = grid;

        auto currentPiece = game.getCurrentPiece();
        state["payload"]["currentPiece"] = {
            {"position", {{"x", currentPiece.getPosition().x}, {"y", currentPiece.getPosition().y}}},
            {"blocks", currentPiece.getBlocks()},
            {"color", currentPiece.getColor()}
        };

        auto nextPiece = game.getNextPiece();
        state["payload"]["nextPiece"] = {
            {"type", static_cast<int>(nextPiece.getType())},
            {"color", nextPiece.getColor()}
        };

        state["payload"]["stats"] = {
            {"score", game.getScore()},
            {"level", game.getLevel()},
            {"lines", game.getLines()}
        };

        state["payload"]["status"] = (game.getStatus() == GameStatus::PLAYING) ? "PLAYING" :
                                     (game.getStatus() == GameStatus::PAUSED) ? "PAUSED" : "GAME_OVER";

        std::string payload = state.dump();
        std::cout << "Sending payload size: " << payload.size() << std::endl;
        conn.send_text(payload);
        std::cout << "Payload sent successfully!" << std::endl;
    } catch (const std::exception& e) {
        std::cerr << "EXCEPTION in broadcastGameState: " << e.what() << std::endl;
    } catch (...) {
        std::cerr << "UNKNOWN EXCEPTION in broadcastGameState" << std::endl;
    }
}

int main() {
    crow::SimpleApp app;

    CROW_WEBSOCKET_ROUTE(app, "/ws")
        .onopen([&](crow::websocket::connection& conn) {
            std::cout << "Client connected - resetting game" << std::endl;
            {
                std::lock_guard<std::mutex> lock(gameMutex);
                game.reset();
            }
            std::lock_guard<std::mutex> lock(connectionsMutex);
            connections.insert(&conn);
        })
        .onclose([&](crow::websocket::connection& conn, const std::string& reason, uint16_t code) {
            std::cout << "Client disconnected" << std::endl;
            std::lock_guard<std::mutex> lock(connectionsMutex);
            connections.erase(&conn);
        })
        .onmessage([&](crow::websocket::connection& conn, const std::string& data, bool is_binary) {
            auto j = json::parse(data);
            if (j["type"] == "INPUT") {
                std::lock_guard<std::mutex> lock(gameMutex);
                game.handleInput(j["payload"]["action"]);
            }
        });

    // Game loop thread
    std::thread gameLoop([&]() {
        auto lastTime = std::chrono::steady_clock::now();
        while (true) {
            auto now = std::chrono::steady_clock::now();
            float deltaTime = std::chrono::duration<float>(now - lastTime).count();
            lastTime = now;

            bool hasConnections = false;
            {
                std::lock_guard<std::mutex> lock(connectionsMutex);
                hasConnections = !connections.empty();
            }

            if (hasConnections) {
                {
                    std::lock_guard<std::mutex> lock(gameMutex);
                    game.update(deltaTime);
                }

                {
                    std::lock_guard<std::mutex> lock(connectionsMutex);
                    for (auto conn : connections) {
                        broadcastGameState(*conn);
                    }
                }
            }

            std::this_thread::sleep_for(std::chrono::milliseconds(16)); // ~60fps
        }
    });

    app.port(8080).multithreaded().run();
    gameLoop.join();

    return 0;
}
