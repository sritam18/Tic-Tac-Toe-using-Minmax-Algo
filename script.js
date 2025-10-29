(() => {
  const HUMAN = 'X';
  const AI = 'O';

  /** @type {HTMLDivElement} */
  const boardEl = document.getElementById('board');
  /** @type {HTMLParagraphElement} */
  const statusEl = document.getElementById('status');
  /** @type {HTMLButtonElement} */
  const newGameBtn = document.getElementById('newGameBtn');
  /** @type {HTMLButtonElement} */
  const aiFirstBtn = document.getElementById('aiFirstBtn');

  /** @type {(string|null)[]} */
  let board = Array(9).fill(null);
  let gameActive = true;
  let winnerLine = null; // indices of winning line if game over

  const winningLines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
  ];

  function newGame(aiStarts = false) {
    board = Array(9).fill(null);
    gameActive = true;
    winnerLine = null;
    clearCellClasses();
    render();
    setStatus('Your turn.');
    enableAllCells(true);
    if (aiStarts) {
      // Let AI open with optimal move (center if open)
      window.setTimeout(() => aiMove(), 180);
    }
  }

  function setStatus(text) {
    statusEl.textContent = text;
  }

  function render() {
    const cells = boardEl.querySelectorAll('.cell');
    cells.forEach((cell) => {
      const idx = parseInt(cell.getAttribute('data-index'));
      const val = board[idx];
      cell.textContent = val ? val : '';
      cell.classList.toggle('x', val === 'X');
      cell.classList.toggle('o', val === 'O');
    });
    if (winnerLine) {
      winnerLine.forEach((i) => {
        const cell = boardEl.querySelector(`.cell[data-index="${i}"]`);
        if (cell) cell.classList.add('win');
      });
    }
  }

  function clearCellClasses() {
    const cells = boardEl.querySelectorAll('.cell');
    cells.forEach((cell) => cell.classList.remove('x', 'o', 'win'));
  }

  function enableAllCells(enable) {
    const cells = boardEl.querySelectorAll('.cell');
    cells.forEach((cell) => (cell.disabled = !enable));
  }

  function availableMoves(b) {
    const moves = [];
    for (let i = 0; i < 9; i++) if (b[i] === null) moves.push(i);
    return moves;
  }

  function getWinner(b) {
    for (const line of winningLines) {
      const [a, c, d] = line;
      if (b[a] && b[a] === b[c] && b[a] === b[d]) {
        return { winner: b[a], line };
      }
    }
    if (availableMoves(b).length === 0) return { winner: 'draw', line: null };
    return { winner: null, line: null };
  }

  function evaluate(b, depth) {
    const { winner } = getWinner(b);
    if (winner === AI) return 10 - depth;
    if (winner === HUMAN) return depth - 10;
    return 0;
  }

  function minimax(b, depth, isMaximizing) {
    const { winner } = getWinner(b);
    if (winner !== null) {
      return { score: evaluate(b, depth), index: -1 };
    }

    if (isMaximizing) {
      let bestScore = -Infinity;
      let bestMove = -1;
      for (const move of availableMoves(b)) {
        b[move] = AI;
        const result = minimax(b, depth + 1, false);
        b[move] = null;
        if (result.score > bestScore) {
          bestScore = result.score;
          bestMove = move;
        }
      }
      return { score: bestScore, index: bestMove };
    } else {
      let bestScore = Infinity;
      let bestMove = -1;
      for (const move of availableMoves(b)) {
        b[move] = HUMAN;
        const result = minimax(b, depth + 1, true);
        b[move] = null;
        if (result.score < bestScore) {
          bestScore = result.score;
          bestMove = move;
        }
      }
      return { score: bestScore, index: bestMove };
    }
  }

  function aiMove() {
    if (!gameActive) return;
    const { index } = minimax([...board], 0, true);
    if (index !== -1) {
      board[index] = AI;
      afterMove();
    }
  }

  function afterMove() {
    const result = getWinner(board);
    if (result.winner) {
      gameActive = false;
      winnerLine = result.line;
      render();
      enableAllCells(false);
      if (result.winner === 'draw') setStatus('Draw!');
      else if (result.winner === HUMAN) setStatus('You win!');
      else setStatus('AI wins!');
      return;
    }
    render();
  }

  function onCellClick(e) {
    if (!gameActive) return;
    /** @type {HTMLButtonElement} */
    const cell = e.currentTarget;
    const idx = parseInt(cell.getAttribute('data-index'));
    if (board[idx] !== null) return;
    board[idx] = HUMAN;
    afterMove();
    if (gameActive) {
      // Small delay for UX
      window.setTimeout(() => aiMove(), 120);
      setStatus('AI is thinking…');
    }
  }

  function wireEvents() {
    const cells = boardEl.querySelectorAll('.cell');
    cells.forEach((cell) => cell.addEventListener('click', onCellClick));
    newGameBtn.addEventListener('click', () => newGame(false));
    aiFirstBtn.addEventListener('click', () => newGame(true));
  }

  // Init
  wireEvents();
  newGame(false);
})();


