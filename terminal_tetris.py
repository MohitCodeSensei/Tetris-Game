import os
import sys
import time
import random
import msvcrt

# Enable ANSI escape sequences on Windows console
os.system('')

# Hide cursor
print("\033[?25l", end="")

# Colors mapping
COLORS = {
    'cyan': '\033[96m',
    'yellow': '\033[93m',
    'purple': '\033[95m',
    'green': '\033[92m',
    'red': '\033[91m',
    'blue': '\033[94m',
    'orange': '\033[38;5;208m',
    'reset': '\033[0m',
    'gray': '\033[90m',
    'bg_grid': '\033[2m', # Faint / dim
}

# Unicode symbols
BLOCK = "██"
EMPTY_CELL = "  "
GRID_DOT = "· " # Faint dot for empty spaces inside board

# Game dimensions
WIDTH = 10
HEIGHT = 20

# Tetromino shapes and their 4 rotation positions relative to pivot
SHAPES = {
    'I': [
        [(0, 1), (1, 1), (2, 1), (3, 1)],
        [(2, 0), (2, 1), (2, 2), (2, 3)],
        [(1, 0), (1, 1), (1, 2), (1, 3)],
        [(0, 2), (1, 2), (2, 2), (3, 2)]
    ],
    'O': [
        [(0, 0), (1, 0), (0, 1), (1, 1)],
        [(0, 0), (1, 0), (0, 1), (1, 1)],
        [(0, 0), (1, 0), (0, 1), (1, 1)],
        [(0, 0), (1, 0), (0, 1), (1, 1)]
    ],
    'T': [
        [(0, 1), (1, 1), (2, 1), (1, 0)],
        [(1, 0), (1, 1), (1, 2), (0, 1)],
        [(0, 0), (1, 0), (2, 0), (1, 1)],
        [(1, 0), (1, 1), (1, 2), (2, 1)]
    ],
    'S': [
        [(0, 1), (1, 1), (1, 0), (2, 0)],
        [(1, 0), (1, 1), (0, 1), (0, 2)],
        [(0, 0), (1, 0), (1, 1), (2, 1)],
        [(1, 0), (1, 1), (2, 1), (2, 2)]
    ],
    'Z': [
        [(0, 0), (1, 0), (1, 1), (2, 1)],
        [(1, 0), (1, 1), (0, 1), (0, 2)],
        [(0, 1), (1, 1), (1, 0), (2, 0)],
        [(1, 0), (1, 1), (2, 1), (2, 2)]
    ],
    'J': [
        [(0, 0), (0, 1), (1, 1), (2, 1)],
        [(1, 0), (1, 1), (1, 2), (0, 2)],
        [(0, 0), (1, 0), (2, 0), (2, 1)],
        [(1, 0), (0, 0), (0, 1), (0, 2)]
    ],
    'L': [
        [(2, 0), (0, 1), (1, 1), (2, 1)],
        [(1, 0), (1, 1), (1, 2), (2, 2)],
        [(0, 0), (1, 0), (2, 0), (2, 1)],
        [(1, 0), (0, 0), (0, 1), (0, 2)]
    ]
}

COLOR_MAP = {
    'I': 'cyan',
    'O': 'yellow',
    'T': 'purple',
    'S': 'green',
    'Z': 'red',
    'J': 'blue',
    'L': 'orange'
}

class Tetromino:
    def __init__(self, shape_type):
        self.type = shape_type
        self.color = COLOR_MAP[shape_type]
        self.rotation = 0
        self.x = 3
        self.y = 0

    def get_blocks(self):
        return SHAPES[self.type][self.rotation]

    def get_absolute_blocks(self, dx=0, dy=0, rotation_offset=0):
        rot = (self.rotation + rotation_offset) % 4
        blocks = SHAPES[self.type][rot]
        return [(self.x + b[0] + dx, self.y + b[1] + dy) for b in blocks]

    def rotate(self):
        self.rotation = (self.rotation + 1) % 4

class TerminalTetris:
    def __init__(self):
        self.grid = [[None for _ in range(WIDTH)] for _ in range(HEIGHT)]
        self.score = 0
        self.level = 1
        self.lines_cleared = 0
        self.game_over = False
        self.paused = False
        
        self.current_piece = None
        self.next_piece = None
        self.spawn_piece()

    def spawn_piece(self):
        if self.next_piece is None:
            self.next_piece = Tetromino(random.choice(list(SHAPES.keys())))
        
        self.current_piece = self.next_piece
        self.next_piece = Tetromino(random.choice(list(SHAPES.keys())))

        # Check spawn collision
        if not self.is_valid_position(self.current_piece):
            self.game_over = True

    def is_valid_position(self, piece, dx=0, dy=0, rotation_offset=0):
        for px, py in piece.get_absolute_blocks(dx, dy, rotation_offset):
            if px < 0 or px >= WIDTH or py >= HEIGHT:
                return False
            if py >= 0 and self.grid[py][px] is not None:
                return False
        return True

    def lock_piece(self):
        for px, py in self.current_piece.get_absolute_blocks():
            if 0 <= py < HEIGHT:
                self.grid[py][px] = self.current_piece.color
        
        self.clear_lines()
        self.spawn_piece()

    def clear_lines(self):
        lines_to_clear = []
        for r in range(HEIGHT):
            if all(cell is not None for cell in self.grid[r]):
                lines_to_clear.append(r)

        cleared = len(lines_to_clear)
        if cleared > 0:
            # Animate line clear flash (subtle cool effect)
            self.draw_flash_animation(lines_to_clear)
            
            # Remove completed rows and insert empty rows at top
            for r in lines_to_clear:
                self.grid.pop(r)
                self.grid.insert(0, [None for _ in range(WIDTH)])

            self.lines_cleared += cleared
            # C++ scoring formula
            if cleared == 1:
                self.score += 100
            elif cleared == 2:
                self.score += 300
            elif cleared == 3:
                self.score += 500
            elif cleared >= 4:
                self.score += 800

            self.level = 1 + (self.lines_cleared // 10)

    def draw_flash_animation(self, rows):
        # Flash visual lines white then clear
        for _ in range(2):
            for r in rows:
                self.grid[r] = ['reset' for _ in range(WIDTH)]
            self.draw()
            time.sleep(0.05)

    def move(self, dx, dy):
        if self.is_valid_position(self.current_piece, dx, dy):
            self.current_piece.x += dx
            self.current_piece.y += dy
            return True
        return False

    def rotate(self):
        if self.is_valid_position(self.current_piece, rotation_offset=1):
            self.current_piece.rotate()

    def hard_drop(self):
        drop_dist = 0
        while self.is_valid_position(self.current_piece, 0, drop_dist + 1):
            drop_dist += 1
        self.current_piece.y += drop_dist
        self.lock_piece()

    def soft_drop(self):
        if not self.move(0, 1):
            self.lock_piece()

    def draw(self):
        # Move cursor to home (top-left) to avoid flickering
        buf = "\033[H"
        
        # Color palettes
        pink = "\033[38;5;205m"
        cyan = "\033[38;5;81m"
        yellow = "\033[38;5;220m"
        
        # Header banner
        buf += f"{pink}╔═══════════════════════════════════════════╗{COLORS['reset']}\n"
        buf += f"{pink}║   {cyan}🎮 {yellow}NEON TETRIS: TERMINAL EDITION{cyan} 🎮   {pink}║{COLORS['reset']}\n"
        buf += f"{pink}╚═══════════════════════════════════════════╝{COLORS['reset']}\n\n"

        # Create temporary visual representation of the grid
        temp_grid = [[self.grid[y][x] for x in range(WIDTH)] for y in range(HEIGHT)]
        
        # Overlay the current active falling piece on the temporary grid
        if not self.game_over:
            for px, py in self.current_piece.get_absolute_blocks():
                if 0 <= py < HEIGHT and 0 <= px < WIDTH:
                    temp_grid[py][px] = self.current_piece.color

        # Draw the gameplay area & side dashboard
        # Game Board Border characters: ╔ ═ ╗ ║ ╚ ╝
        sidebar_x = 26
        
        # Line 0 of game board
        buf += f"    {cyan}╔{'═' * (WIDTH * 2)}╗{COLORS['reset']}"
        buf += f"   {pink}SCORE:{COLORS['reset']} {self.score:<12}\n"
        
        # Line 1
        buf += f"    ║"
        for x in range(WIDTH):
            cell = temp_grid[0][x]
            if cell == 'reset':
                buf += f"\033[97m{BLOCK}{COLORS['reset']}"
            elif cell:
                buf += f"{COLORS[cell]}{BLOCK}{COLORS['reset']}"
            else:
                buf += f"{COLORS['bg_grid']}{GRID_DOT}{COLORS['reset']}"
        buf += f"║"
        buf += f"   {pink}LEVEL:{COLORS['reset']} {self.level:<12}\n"

        # Line 2
        buf += f"    ║"
        for x in range(WIDTH):
            cell = temp_grid[1][x]
            if cell == 'reset':
                buf += f"\033[97m{BLOCK}{COLORS['reset']}"
            elif cell:
                buf += f"{COLORS[cell]}{BLOCK}{COLORS['reset']}"
            else:
                buf += f"{COLORS['bg_grid']}{GRID_DOT}{COLORS['reset']}"
        buf += f"║"
        buf += f"   {pink}LINES:{COLORS['reset']} {self.lines_cleared:<12}\n"

        # Line 3
        buf += f"    ║"
        for x in range(WIDTH):
            cell = temp_grid[2][x]
            if cell == 'reset':
                buf += f"\033[97m{BLOCK}{COLORS['reset']}"
            elif cell:
                buf += f"{COLORS[cell]}{BLOCK}{COLORS['reset']}"
            else:
                buf += f"{COLORS['bg_grid']}{GRID_DOT}{COLORS['reset']}"
        buf += f"║"
        buf += f"   {cyan}═════════════════════{COLORS['reset']}\n"

        # Line 4 (Next Piece preview box start)
        buf += f"    ║"
        for x in range(WIDTH):
            cell = temp_grid[3][x]
            if cell == 'reset':
                buf += f"\033[97m{BLOCK}{COLORS['reset']}"
            elif cell:
                buf += f"{COLORS[cell]}{BLOCK}{COLORS['reset']}"
            else:
                buf += f"{COLORS['bg_grid']}{GRID_DOT}{COLORS['reset']}"
        buf += f"║"
        buf += f"   {cyan}NEXT PIECE:{COLORS['reset']}\n"

        # Lines 5-8 (Draw the next piece in a 4x4 preview)
        next_blocks = SHAPES[self.next_piece.type][0]
        next_color = COLORS[self.next_piece.color]
        
        # Build 4x4 preview grid
        preview_grid = [["  " for _ in range(4)] for _ in range(4)]
        # Center adjustments
        offset_y = 1 if self.next_piece.type in ['O', 'T', 'S', 'Z', 'J', 'L'] else 0
        offset_x = 0 if self.next_piece.type in ['I'] else 1
        
        for px, py in next_blocks:
            if 0 <= py < 4 and 0 <= px < 4:
                preview_grid[py][px] = BLOCK

        for row_idx in range(4):
            buf += f"    ║"
            # Draw board row
            y_board = 4 + row_idx
            for x in range(WIDTH):
                cell = temp_grid[y_board][x]
                if cell == 'reset':
                    buf += f"\033[97m{BLOCK}{COLORS['reset']}"
                elif cell:
                    buf += f"{COLORS[cell]}{BLOCK}{COLORS['reset']}"
                else:
                    buf += f"{COLORS['bg_grid']}{GRID_DOT}{COLORS['reset']}"
            buf += f"║   "
            
            # Draw Next Piece Row
            buf += f"  "
            for col_idx in range(4):
                char = preview_grid[row_idx][col_idx]
                if char == BLOCK:
                    buf += f"{next_color}{BLOCK}{COLORS['reset']}"
                else:
                    buf += "  "
            buf += "\n"

        # Line 9
        buf += f"    ║"
        for x in range(WIDTH):
            cell = temp_grid[8][x]
            if cell == 'reset':
                buf += f"\033[97m{BLOCK}{COLORS['reset']}"
            elif cell:
                buf += f"{COLORS[cell]}{BLOCK}{COLORS['reset']}"
            else:
                buf += f"{COLORS['bg_grid']}{GRID_DOT}{COLORS['reset']}"
        buf += f"║"
        buf += f"   {cyan}═════════════════════{COLORS['reset']}\n"

        # Line 10 (Controls header)
        buf += f"    ║"
        for x in range(WIDTH):
            cell = temp_grid[9][x]
            if cell == 'reset':
                buf += f"\033[97m{BLOCK}{COLORS['reset']}"
            elif cell:
                buf += f"{COLORS[cell]}{BLOCK}{COLORS['reset']}"
            else:
                buf += f"{COLORS['bg_grid']}{GRID_DOT}{COLORS['reset']}"
        buf += f"║"
        buf += f"   {yellow}🕹️ CONTROLS:{COLORS['reset']}\n"

        # Remaining board rows and control mappings
        controls = [
            ("◄ / A", "Move Left"),
            ("► / D", "Move Right"),
            ("▲ / W", "Rotate CW"),
            ("▼ / S", "Soft Drop"),
            ("Space", "Hard Drop"),
            ("P", "Pause / Resume"),
            ("Q", "Quit Game")
        ]

        for idx in range(10, HEIGHT):
            buf += f"    ║"
            for x in range(WIDTH):
                cell = temp_grid[idx][x]
                if cell == 'reset':
                    buf += f"\033[97m{BLOCK}{COLORS['reset']}"
                elif cell:
                    buf += f"{COLORS[cell]}{BLOCK}{COLORS['reset']}"
                else:
                    buf += f"{COLORS['bg_grid']}{GRID_DOT}{COLORS['reset']}"
            buf += f"║"
            
            control_idx = idx - 11
            if 0 <= control_idx < len(controls):
                key, action = controls[control_idx]
                buf += f"     {COLORS['gray']}{key:<7}{COLORS['reset']} - {action}"
            buf += "\n"

        # Bottom Border
        buf += f"    {cyan}╚{'═' * (WIDTH * 2)}╝{COLORS['reset']}\n"

        # Game Over / Pause text overlay spacing
        if self.game_over:
            buf += f"\n   {COLORS['red']}💥 GAME OVER! 💥{COLORS['reset']} Press {yellow}[Q]{COLORS['reset']} to quit, or {yellow}[R]{COLORS['reset']} to restart.\n"
        elif self.paused:
            buf += f"\n   {yellow}⏸️ GAME PAUSED ⏸️{COLORS['reset']} Press {yellow}[P]{COLORS['reset']} to resume.\n"
        else:
            buf += "\n                                        \n" # Empty filler line

        sys.stdout.write(buf)
        sys.stdout.flush()

def main():
    # Setup terminal size check / prompt
    print("\033[2J\033[H", end="") # Initial full screen clear
    
    # Check screen dimensions roughly or just prompt user to resize
    sys.stdout.write("Initializing terminal...")
    sys.stdout.flush()
    time.sleep(0.5)
    
    game = TerminalTetris()
    last_fall_time = time.time()
    
    try:
        while not game.game_over or msvcrt.kbhit():
            now = time.time()
            
            # Read inputs non-blocking
            if msvcrt.kbhit():
                ch = msvcrt.getch()
                # If special key (arrow key or similar), it is prefixed by \xe0 or \x00 on Windows
                if ch in (b'\xe0', b'\x00'):
                    arrow = msvcrt.getch()
                    if not game.paused and not game.game_over:
                        if arrow == b'H': # Up Arrow
                            game.rotate()
                        elif arrow == b'P': # Down Arrow
                            game.soft_drop()
                        elif arrow == b'K': # Left Arrow
                            game.move(-1, 0)
                        elif arrow == b'M': # Right Arrow
                            game.move(1, 0)
                else:
                    # Regular character inputs
                    try:
                        key = ch.decode('utf-8').lower()
                    except UnicodeDecodeError:
                        key = ''

                    if key == 'q':
                        break
                    elif key == 'p':
                        game.paused = not game.paused
                    elif key == 'r' and game.game_over:
                        game = TerminalTetris()
                        last_fall_time = time.time()
                    
                    if not game.paused and not game.game_over:
                        if key == ' ':
                            game.hard_drop()
                            last_fall_time = now # reset drop timer
                        elif key == 'a':
                            game.move(-1, 0)
                        elif key == 'd':
                            game.move(1, 0)
                        elif key == 'w':
                            game.rotate()
                        elif key == 's':
                            game.soft_drop()

            # Handle automatic piece falling
            if not game.game_over and not game.paused:
                # Speed increases with level
                fall_speed = max(0.05, 1.0 - (game.level - 1) * 0.1)
                if now - last_fall_time >= fall_speed:
                    if not game.move(0, 1):
                        game.lock_piece()
                    last_fall_time = now

            # Render frame
            game.draw()
            
            # Small delay to keep CPU usage low
            time.sleep(0.01)

        # Post-game clean exit state
        while True:
            game.draw()
            if msvcrt.kbhit():
                ch = msvcrt.getch()
                if ch in (b'\xe0', b'\x00'):
                    msvcrt.getch()
                else:
                    key = ch.decode('utf-8', errors='ignore').lower()
                    if key == 'q':
                        break
                    elif key == 'r':
                        # Restart
                        main()
                        return

    finally:
        # Show cursor back
        print("\033[?25h", end="")
        print("\nThanks for playing! Goodbye!\n")

if __name__ == "__main__":
    main()
