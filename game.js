/* ========================================
   MYSTIC CHESS - GAME LOGIC
   ======================================== */
   
// === PIECE SYMBOLS ===
const PIECES = {
    wizard: '🧙',
    assassin: '🗡️',
    guardian: '🛡️',
    dragon: '🐉',
    pawn: { white: '♟', black: '♙' },
    king: '♔'
};

// === GAME STATE VARIABLES ===
let board = [];
let currentTurn = 'white';
let selectedSquare = null;
let validMoves = [];
let gameHistory = [];
let whitePowerSurge = false;
let blackPowerSurge = false;
let powerSurgeActive = false;
let whiteCanCastle = { kingSide: true, queenSide: true };
let blackCanCastle = { kingSide: true, queenSide: true };
let wizardJumps = { white: {}, black: {} };
let pendingPromotion = null;

// === INITIALIZE BOARD ===
function initBoard() {
    board = Array(8).fill(null).map(() => Array(8).fill(null));
    
    // Black pieces (rank 8)
    board[0][0] = { type: 'guardian', color: 'black' };
    board[0][1] = { type: 'assassin', color: 'black' };
    board[0][2] = { type: 'wizard', color: 'black', id: 'b1' };
    board[0][3] = { type: 'dragon', color: 'black' };
    board[0][4] = { type: 'king', color: 'black' };
    board[0][5] = { type: 'wizard', color: 'black', id: 'b2' };
    board[0][6] = { type: 'assassin', color: 'black' };
    board[0][7] = { type: 'guardian', color: 'black' };
    
    // Black pawns (rank 7)
    for (let i = 0; i < 8; i++) {
        board[1][i] = { type: 'pawn', color: 'black' };
    }
    
    // White pawns (rank 2)
    for (let i = 0; i < 8; i++) {
        board[6][i] = { type: 'pawn', color: 'white' };
    }
    
    // White pieces (rank 1)
    board[7][0] = { type: 'guardian', color: 'white' };
    board[7][1] = { type: 'assassin', color: 'white' };
    board[7][2] = { type: 'wizard', color: 'white', id: 'w1' };
    board[7][3] = { type: 'dragon', color: 'white' };
    board[7][4] = { type: 'king', color: 'white' };
    board[7][5] = { type: 'wizard', color: 'white', id: 'w2' };
    board[7][6] = { type: 'assassin', color: 'white' };
    board[7][7] = { type: 'guardian', color: 'white' };

    wizardJumps = {
        white: { w1: false, w2: false },
        black: { b1: false, b2: false }
    };

    renderBoard();
}

// === RENDER BOARD ===
function renderBoard() {
    const chessboard = document.getElementById('chessboard');
    chessboard.innerHTML = '';

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const square = document.createElement('div');
            square.className = 'square';
            square.className += (row + col) % 2 === 0 ? ' light' : ' dark';
            square.dataset.row = row;
            square.dataset.col = col;

            if (selectedSquare && selectedSquare.row === row && selectedSquare.col === col) {
                square.classList.add('selected');
            }

            if (validMoves.some(m => m.row === row && m.col === col)) {
                if (board[row][col]) {
                    square.classList.add('capture-move');
                } else {
                    square.classList.add('valid-move');
                }
            }

            const piece = board[row][col];
            if (piece) {
                const pieceEl = document.createElement('div');
                pieceEl.className = `piece ${piece.color}`;
                
                // Handle piece display
                if (piece.type === 'king') {
                    pieceEl.textContent = piece.color === 'white' ? '♔' : '♚';
                } else if (piece.type === 'pawn') {
                    pieceEl.textContent = PIECES.pawn[piece.color];
                } else {
                    pieceEl.textContent = PIECES[piece.type];
                }
                
                square.appendChild(pieceEl);
            }

            square.onclick = () => handleSquareClick(row, col);
            chessboard.appendChild(square);
        }
    }

    updateTurnIndicator();
    updatePowerSurgeButton();
}

// === HANDLE SQUARE CLICK ===
function handleSquareClick(row, col) {
    const piece = board[row][col];

    if (selectedSquare) {
        const moveValid = validMoves.some(m => m.row === row && m.col === col);
        if (moveValid) {
            makeMove(selectedSquare.row, selectedSquare.col, row, col);
        } else if (piece && piece.color === currentTurn) {
            selectSquare(row, col);
        } else {
            selectedSquare = null;
            validMoves = [];
        }
    } else if (piece && piece.color === currentTurn) {
        selectSquare(row, col);
    }

    renderBoard();
}

// === SELECT SQUARE ===
function selectSquare(row, col) {
    selectedSquare = { row, col };
    const piece = board[row][col];
    
    if (powerSurgeActive) {
        validMoves = getQueenMoves(row, col);
    } else {
        validMoves = getValidMoves(row, col, piece);
    }
}

// === GET VALID MOVES ===
function getValidMoves(row, col, piece) {
    let moves = [];

    switch(piece.type) {
        case 'wizard':
            moves = getBishopMoves(row, col);
            if (piece.id && !wizardJumps[piece.color][piece.id]) {
                moves = moves.concat(getKnightMoves(row, col));
            }
            break;
        case 'assassin':
            moves = getKnightMoves(row, col);
            break;
        case 'guardian':
            moves = getRookMoves(row, col);
            break;
        case 'dragon':
            moves = getDragonMoves(row, col);
            break;
        case 'pawn':
            moves = getPawnMoves(row, col, piece.color);
            break;
        case 'king':
            moves = getKingMoves(row, col);
            break;
    }

    return moves.filter(m => !wouldBeInCheck(row, col, m.row, m.col));
}

// === MOVEMENT FUNCTIONS ===
function getBishopMoves(row, col) {
    const moves = [];
    const directions = [[-1,-1], [-1,1], [1,-1], [1,1]];
    
    for (let [dr, dc] of directions) {
        for (let i = 1; i < 8; i++) {
            const newRow = row + dr * i;
            const newCol = col + dc * i;
            if (newRow < 0 || newRow > 7 || newCol < 0 || newCol > 7) break;
            
            const target = board[newRow][newCol];
            if (!target) {
                moves.push({ row: newRow, col: newCol });
            } else {
                if (target.color !== board[row][col].color) {
                    moves.push({ row: newRow, col: newCol });
                }
                break;
            }
        }
    }
    return moves;
}

function getKnightMoves(row, col) {
    const moves = [];
    const offsets = [[-2,-1], [-2,1], [-1,-2], [-1,2], [1,-2], [1,2], [2,-1], [2,1]];
    
    for (let [dr, dc] of offsets) {
        const newRow = row + dr;
        const newCol = col + dc;
        if (newRow >= 0 && newRow <= 7 && newCol >= 0 && newCol <= 7) {
            const target = board[newRow][newCol];
            if (!target || target.color !== board[row][col].color) {
                moves.push({ row: newRow, col: newCol });
            }
        }
    }
    return moves;
}

function getRookMoves(row, col) {
    const moves = [];
    const directions = [[-1,0], [1,0], [0,-1], [0,1]];
    
    for (let [dr, dc] of directions) {
        for (let i = 1; i < 8; i++) {
            const newRow = row + dr * i;
            const newCol = col + dc * i;
            if (newRow < 0 || newRow > 7 || newCol < 0 || newCol > 7) break;
            
            const target = board[newRow][newCol];
            if (!target) {
                moves.push({ row: newRow, col: newCol });
            } else {
                if (target.color !== board[row][col].color) {
                    moves.push({ row: newRow, col: newCol });
                }
                break;
            }
        }
    }
    return moves;
}

function getQueenMoves(row, col) {
    return [...getBishopMoves(row, col), ...getRookMoves(row, col)];
}

function getDragonMoves(row, col) {
    const moves = [];
    const directions = [[-1,-1], [-1,0], [-1,1], [0,-1], [0,1], [1,-1], [1,0], [1,1]];
    
    for (let [dr, dc] of directions) {
        let blockedCount = 0;
        for (let i = 1; i <= 3; i++) {
            const newRow = row + dr * i;
            const newCol = col + dc * i;
            if (newRow < 0 || newRow > 7 || newCol < 0 || newCol > 7) break;
            
            const target = board[newRow][newCol];
            if (target) {
                blockedCount++;
                if (blockedCount > 1) break;
                if (target.color !== board[row][col].color && i <= 3) {
                    moves.push({ row: newRow, col: newCol });
                }
                if (target.color === board[row][col].color) break;
            } else if (blockedCount <= 1) {
                moves.push({ row: newRow, col: newCol });
            }
        }
    }
    return moves;
}

function getPawnMoves(row, col, color) {
    const moves = [];
    const direction = color === 'white' ? -1 : 1;
    const startRow = color === 'white' ? 6 : 1;

    // Forward move
    if (!board[row + direction]?.[col]) {
        moves.push({ row: row + direction, col });
        
        // Double move from start
        if (row === startRow && !board[row + 2 * direction]?.[col]) {
            moves.push({ row: row + 2 * direction, col });
        }
    }

    // Diagonal captures
    for (let dc of [-1, 1]) {
        const newCol = col + dc;
        if (newCol >= 0 && newCol <= 7) {
            const target = board[row + direction]?.[newCol];
            if (target && target.color !== color) {
                // Check Guardian protection
                if (!isPawnProtected(row + direction, newCol)) {
                    moves.push({ row: row + direction, col: newCol });
                }
            }
        }
    }

    return moves;
}

function isPawnProtected(row, col) {
    const piece = board[row][col];
    if (!piece || piece.type !== 'pawn') return false;

    for (let r = 0; r < 8; r++) {
        const guardian = board[r][col];
        if (guardian && guardian.type === 'guardian' && guardian.color === piece.color) {
            return true;
        }
    }
    return false;
}

function getKingMoves(row, col) {
    const moves = [];
    const offsets = [[-1,-1], [-1,0], [-1,1], [0,-1], [0,1], [1,-1], [1,0], [1,1]];
    
    for (let [dr, dc] of offsets) {
        const newRow = row + dr;
        const newCol = col + dc;
        if (newRow >= 0 && newRow <= 7 && newCol >= 0 && newCol <= 7) {
            const target = board[newRow][newCol];
            if (!target || target.color !== board[row][col].color) {
                moves.push({ row: newRow, col: newCol });
            }
        }
    }
    return moves;
}

// === CHECK DETECTION ===
function isInCheck(color) {
    let kingPos = null;
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = board[r][c];
            if (piece && piece.type === 'king' && piece.color === color) {
                kingPos = { row: r, col: c };
                break;
            }
        }
        if (kingPos) break;
    }

    if (!kingPos) return false;

    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = board[r][c];
            if (piece && piece.color !== color) {
                const moves = getValidMovesRaw(r, c, piece);
                if (moves.some(m => m.row === kingPos.row && m.col === kingPos.col)) {
                    return true;
                }
            }
        }
    }
    return false;
}

function getValidMovesRaw(row, col, piece) {
    switch(piece.type) {
        case 'wizard': return getBishopMoves(row, col);
        case 'assassin': return getKnightMoves(row, col);
        case 'guardian': return getRookMoves(row, col);
        case 'dragon': return getDragonMoves(row, col);
        case 'pawn': return getPawnMoves(row, col, piece.color);
        case 'king': return getKingMoves(row, col);
        default: return [];
    }
}

function wouldBeInCheck(fromRow, fromCol, toRow, toCol) {
    const tempPiece = board[toRow][toCol];
    const movingPiece = board[fromRow][fromCol];
    
    board[toRow][toCol] = movingPiece;
    board[fromRow][fromCol] = null;
    
    const inCheck = isInCheck(movingPiece.color);
    
    board[fromRow][fromCol] = movingPiece;
    board[toRow][toCol] = tempPiece;
    
    return inCheck;
}

// === MAKE MOVE ===
function makeMove(fromRow, fromCol, toRow, toCol) {
    const piece = board[fromRow][fromCol];
    const capturedPiece = board[toRow][toCol];

    gameHistory.push({
        from: { row: fromRow, col: fromCol },
        to: { row: toRow, col: toCol },
        piece: { ...piece },
        captured: capturedPiece ? { ...capturedPiece } : null,
        powerSurge: powerSurgeActive
    });

    // Check wizard jump
    if (piece.type === 'wizard' && piece.id) {
        const knightMove = Math.abs(toRow - fromRow) === 2 && Math.abs(toCol - fromCol) === 1 ||
                          Math.abs(toRow - fromRow) === 1 && Math.abs(toCol - fromCol) === 2;
        if (knightMove) {
            wizardJumps[piece.color][piece.id] = true;
        }
    }

    // Check assassin effect
    if (piece.type === 'assassin') {
        const enemyKingColor = piece.color === 'white' ? 'black' : 'white';
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                const checkRow = toRow + dr;
                const checkCol = toCol + dc;
                if (checkRow >= 0 && checkRow <= 7 && checkCol >= 0 && checkCol <= 7) {
                    const target = board[checkRow][checkCol];
                    if (target && target.type === 'king' && target.color === enemyKingColor) {
                        if (enemyKingColor === 'white') {
                            whiteCanCastle = { kingSide: false, queenSide: false };
                        } else {
                            blackCanCastle = { kingSide: false, queenSide: false };
                        }
                    }
                }
            }
        }
    }

    board[toRow][toCol] = piece;
    board[fromRow][fromCol] = null;

    // Check pawn promotion
    if (piece.type === 'pawn') {
        const promotionRow = piece.color === 'white' ? 0 : 7;
        if (toRow === promotionRow) {
            pendingPromotion = { row: toRow, col: toCol, color: piece.color };
            document.getElementById('promotionModal').style.display = 'flex';
            return;
        }
    }

    if (powerSurgeActive) {
        if (currentTurn === 'white') {
            whitePowerSurge = true;
        } else {
            blackPowerSurge = true;
        }
        powerSurgeActive = false;
    }

    selectedSquare = null;
    validMoves = [];
    currentTurn = currentTurn === 'white' ? 'black' : 'white';

    if (isCheckmate(currentTurn)) {
        const winner = currentTurn === 'white' ? 'Black' : 'White';
        showGameStatus(`🏆 Checkmate! ${winner} Wins!`);
    } else if (isInCheck(currentTurn)) {
        showGameStatus(`⚠️ ${currentTurn === 'white' ? 'White' : 'Black'} is in Check!`);
        setTimeout(() => hideGameStatus(), 3000);
    }

    renderBoard();
}

// === PAWN PROMOTION ===
function promotePawn(type) {
    if (!pendingPromotion) return;
    
    board[pendingPromotion.row][pendingPromotion.col] = {
        type: type,
        color: pendingPromotion.color,
        id: type === 'wizard' ? `${pendingPromotion.color[0]}p${Date.now()}` : undefined
    };

    if (type === 'wizard') {
        wizardJumps[pendingPromotion.color][board[pendingPromotion.row][pendingPromotion.col].id] = false;
    }

    document.getElementById('promotionModal').style.display = 'none';
    pendingPromotion = null;

    if (powerSurgeActive) {
        if (currentTurn === 'white') {
            whitePowerSurge = true;
        } else {
            blackPowerSurge = true;
        }
        powerSurgeActive = false;
    }

    currentTurn = currentTurn === 'white' ? 'black' : 'white';
    renderBoard();
}

// === CHECKMATE DETECTION ===
function isCheckmate(color) {
    if (!isInCheck(color)) return false;

    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = board[r][c];
            if (piece && piece.color === color) {
                const moves = getValidMoves(r, c, piece);
                if (moves.length > 0) return false;
            }
        }
    }
    return true;
}

// === UI UPDATE FUNCTIONS ===
function updateTurnIndicator() {
    const indicator = document.getElementById('turnIndicator');
    indicator.textContent = `${currentTurn === 'white' ? 'White' : 'Black'}'s Turn`;
    indicator.className = 'turn-indicator';
    indicator.classList.add(currentTurn === 'white' ? 'white-turn' : 'black-turn');
}

function updatePowerSurgeButton() {
    const btn = document.getElementById('powerSurgeBtn');
    const used = currentTurn === 'white' ? whitePowerSurge : blackPowerSurge;
    btn.disabled = used || powerSurgeActive;
    btn.textContent = powerSurgeActive ? '⚡ ACTIVE!' : (used ? '⚡ Used' : '⚡ Power Surge');
}

// === GAME CONTROL FUNCTIONS ===
function activatePowerSurge() {
    const used = currentTurn === 'white' ? whitePowerSurge : blackPowerSurge;
    if (!used && !powerSurgeActive) {
        powerSurgeActive = true;
        showGameStatus(`⚡ Power Surge Activated! Move any piece like a Queen!`);
        setTimeout(() => hideGameStatus(), 3000);
        renderBoard();
    }
}

function undoMove() {
    if (gameHistory.length === 0) return;
    
    const lastMove = gameHistory.pop();
    board[lastMove.from.row][lastMove.from.col] = lastMove.piece;
    board[lastMove.to.row][lastMove.to.col] = lastMove.captured;
    
    if (lastMove.powerSurge) {
        if (currentTurn === 'white') {
            blackPowerSurge = false;
        } else {
            whitePowerSurge = false;
        }
    }
    
    currentTurn = currentTurn === 'white' ? 'black' : 'white';
    selectedSquare = null;
    validMoves = [];
    powerSurgeActive = false;
    hideGameStatus();
    renderBoard();
}

function resetGame() {
    if (confirm('Start a new game? Current progress will be lost.')) {
        currentTurn = 'white';
        selectedSquare = null;
        validMoves = [];
        gameHistory = [];
        whitePowerSurge = false;
        blackPowerSurge = false;
        powerSurgeActive = false;
        whiteCanCastle = { kingSide: true, queenSide: true };
        blackCanCastle = { kingSide: true, queenSide: true };
        pendingPromotion = null;
        hideGameStatus();
        initBoard();
    }
}

function showGameStatus(message) {
    const status = document.getElementById('gameStatus');
    status.textContent = message;
    status.style.display = 'block';
}

function hideGameStatus() {
    document.getElementById('gameStatus').style.display = 'none';
}

function toggleInstructions() {
    const inst = document.getElementById('instructions');
    inst.style.display = inst.style.display === 'none' ? 'block' : 'none';
}

// === INITIALIZE GAME ON PAGE LOAD ===
initBoard();