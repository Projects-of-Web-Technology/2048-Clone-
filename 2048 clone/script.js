const boardElement = document.getElementById('board');
const cells = Array.from(document.querySelectorAll('.cell'));
const scoreElement = document.getElementById('score');
const bestScoreElement = document.getElementById('best-score');
const newGameButton = document.getElementById('new-game');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayText = document.getElementById('overlay-text');
const overlayButton = document.getElementById('overlay-button');

const size = 4;
let board = [];
let score = 0;
let bestScore = Number(localStorage.getItem('2048CloneBestScore') || 0);
let gameOver = false;
let won = false;
let touchStartX = 0;
let touchStartY = 0;

function initGame() {
  board = Array.from({ length: size }, () => Array(size).fill(0));
  score = 0;
  gameOver = false;
  won = false;
  overlay.classList.add('hidden');
  addRandomTile();
  addRandomTile();
  updateBoard();
}

function addRandomTile() {
  const emptyCells = [];

  board.forEach((row, rowIndex) => {
    row.forEach((value, colIndex) => {
      if (value === 0) {
        emptyCells.push([rowIndex, colIndex]);
      }
    });
  });

  if (emptyCells.length === 0) {
    return;
  }

  const [row, col] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  board[row][col] = Math.random() < 0.9 ? 2 : 4;
}

function updateBoard() {
  cells.forEach((cell, index) => {
    const row = Math.floor(index / size);
    const col = index % size;
    const value = board[row][col];

    cell.className = 'cell';
    if (value) {
      cell.classList.add(`tile-${value}`);
      cell.textContent = value;
    } else {
      cell.textContent = '';
    }
  });

  scoreElement.textContent = score;
  bestScoreElement.textContent = bestScore;
  localStorage.setItem('2048CloneBestScore', String(bestScore));
}

function transpose(matrix) {
  return matrix[0].map((_, colIndex) => matrix.map((row) => row[colIndex]));
}

function slideLine(line) {
  const filtered = line.filter((value) => value !== 0);
  const merged = [];

  for (let i = 0; i < filtered.length; i += 1) {
    if (filtered[i] === filtered[i + 1]) {
      const mergedValue = filtered[i] * 2;
      merged.push(mergedValue);
      score += mergedValue;
      bestScore = Math.max(bestScore, score);
      i += 1;
    } else {
      merged.push(filtered[i]);
    }
  }

  while (merged.length < size) {
    merged.push(0);
  }

  return merged;
}

function hasAvailableMoves() {
  if (board.some((row) => row.some((value) => value === 0))) {
    return true;
  }

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      const current = board[row][col];
      if (row < size - 1 && board[row + 1][col] === current) return true;
      if (col < size - 1 && board[row][col + 1] === current) return true;
    }
  }

  return false;
}

function showOverlay(title, message) {
  overlayTitle.textContent = title;
  overlayText.textContent = message;
  overlay.classList.remove('hidden');
}

function checkStatus() {
  if (!won && board.some((row) => row.includes(2048))) {
    won = true;
    showOverlay('You Win!', 'You reached 2048. Keep going or start over.');
    return;
  }

  if (!hasAvailableMoves()) {
    gameOver = true;
    showOverlay('Game Over', 'No more moves left. Start a new game.');
  }
}

function move(direction) {
  if (gameOver) {
    return;
  }

  let nextBoard = board.map((row) => [...row]);
  let changed = false;

  switch (direction) {
    case 'left':
      nextBoard = nextBoard.map((row) => slideLine(row));
      break;
    case 'right':
      nextBoard = nextBoard.map((row) => slideLine([...row].reverse()).reverse());
      break;
    case 'up':
      nextBoard = transpose(nextBoard).map((row) => slideLine(row));
      nextBoard = transpose(nextBoard);
      break;
    case 'down':
      nextBoard = transpose(nextBoard).map((row) => slideLine([...row].reverse()).reverse());
      nextBoard = transpose(nextBoard);
      break;
    default:
      break;
  }

  changed = nextBoard.some((row, rowIndex) => row.some((value, colIndex) => value !== board[rowIndex][colIndex]));

  if (changed) {
    board = nextBoard;
    addRandomTile();
    updateBoard();
    checkStatus();
  }
}

function handleKeyDown(event) {
  const keyMap = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down'
  };

  const direction = keyMap[event.key];
  if (direction) {
    event.preventDefault();
    move(direction);
  }
}

function handleSwipe(event) {
  const deltaX = event.changedTouches[0].clientX - touchStartX;
  const deltaY = event.changedTouches[0].clientY - touchStartY;

  if (Math.abs(deltaX) > Math.abs(deltaY)) {
    if (deltaX > 30) {
      move('right');
    } else if (deltaX < -30) {
      move('left');
    }
  } else if (Math.abs(deltaY) > 30) {
    if (deltaY > 0) {
      move('down');
    } else {
      move('up');
    }
  }
}

newGameButton.addEventListener('click', initGame);
overlayButton.addEventListener('click', initGame);
document.addEventListener('keydown', handleKeyDown);
boardElement.addEventListener('touchstart', (event) => {
  touchStartX = event.touches[0].clientX;
  touchStartY = event.touches[0].clientY;
});
boardElement.addEventListener('touchend', handleSwipe);

initGame();
