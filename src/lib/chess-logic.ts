export type PieceType = 'p' | 'r' | 'n' | 'b' | 'q' | 'k';
export type PlayerColor = 'white' | 'black';

export interface Piece {
  id: string;
  type: PieceType;
  color: PlayerColor;
}

export type BoardState = (Piece | null)[][];

export interface Position {
  row: number;
  col: number;
}

export interface Move {
  from: Position;
  to: Position;
}

export const BOARD_SIZE = 6;

const PIECE_VALUES: Record<PieceType, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

const CHECKMATE_VALUE = 50000;
// Contempt factor: make draws slightly worse than 0 to encourage progress
const DRAW_CONTEMPT = -15;

const PAWN_PST = [
  [0,  0,  0,  0,  0,  0],
  [50, 50, 50, 50, 50, 50],
  [10, 10, 25, 25, 10, 10],
  [5,  5, 12, 12,  5,  5],
  [0,  0,  0,  0,  0,  0],
  [0,  0,  0,  0,  0,  0]
];

const KNIGHT_PST = [
  [-50,-40,-30,-30,-40,-50],
  [-40,-20,  0,  0,-20,-40],
  [-30,  5, 15, 15,  5,-30],
  [-30,  5, 15, 15,  5,-30],
  [-40,-20,  0,  0,-20,-40],
  [-50,-40,-30,-30,-40,-50]
];

const BISHOP_PST = [
  [-20,-10,-10,-10,-10,-20],
  [-10,  5,  5,  5,  5,-10],
  [-10,  5, 10, 10,  5,-10],
  [-10,  5, 10, 10,  5,-10],
  [-10,  5,  5,  5,  5,-10],
  [-20,-10,-10,-10,-10,-20]
];

const ROOK_PST = [
  [0,  0,  0,  0,  0,  0],
  [5, 10, 10, 10, 10,  5],
  [-5,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0, -5],
  [0,  0,  0,  0,  0,  0]
];

const QUEEN_PST = [
  [-20,-10,-10,-10,-10,-20],
  [-10,  0,  0,  0,  0,-10],
  [-10,  0,  5,  5,  0,-10],
  [-10,  0,  5,  5,  0,-10],
  [-10,  0,  0,  0,  0,-10],
  [-20,-10,-10,-10,-10,-20]
];

const KING_PST_OPENING = [
  [-30,-40,-40,-40,-40,-30],
  [-30,-40,-40,-40,-40,-30],
  [-30,-40,-40,-40,-40,-30],
  [-30,-40,-40,-40,-40,-30],
  [-20,-30,-30,-30,-30,-20],
  [20, 30, 10, 10, 30, 20]
];

const KING_PST_ENDGAME = [
  [-50,-40,-30,-30,-40,-50],
  [-30,-20,-10,-10,-20,-30],
  [-30,-10, 20, 20,-10,-30],
  [-30,-10, 20, 20,-10,-30],
  [-30,-20,-10,-10,-20,-30],
  [-50,-40,-30,-30,-40,-50]
];

export class ChessGame {
  board: BoardState;
  turn: PlayerColor;
  history: Move[];
  positionHistory: string[];
  isGameOver: boolean;
  status: string;

  constructor() {
    this.board = this.initializeBoard();
    this.turn = 'white';
    this.history = [];
    this.positionHistory = [this.getPositionHash()];
    this.isGameOver = false;
    this.status = 'White to move';
  }

  public getPositionHash(): string {
    return this.exportToString() + '|' + this.turn;
  }

  private initializeBoard(): BoardState {
    const board: BoardState = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
    const backRank: PieceType[] = ['r', 'n', 'b', 'q', 'k', 'r'];

    for (let i = 0; i < BOARD_SIZE; i++) {
      board[0][i] = { id: `black-back-${i}`, type: backRank[i], color: 'black' };
      board[1][i] = { id: `black-pawn-${i}`, type: 'p', color: 'black' };
    }

    for (let i = 0; i < BOARD_SIZE; i++) {
      board[4][i] = { id: `white-pawn-${i}`, type: 'p', color: 'white' };
      board[5][i] = { id: `white-back-${i}`, type: backRank[i], color: 'white' };
    }

    return board;
  }

  clone(): ChessGame {
    const newGame = Object.assign(Object.create(Object.getPrototypeOf(this)), this);
    newGame.board = this.board.map(row => row.map(p => p ? { ...p } : null));
    newGame.history = [...this.history];
    newGame.positionHistory = [...this.positionHistory];
    return newGame;
  }

  static fromHistory(history: Move[], moveIndex?: number): ChessGame {
    const game = new ChessGame();
    const limit = moveIndex !== undefined ? moveIndex + 1 : history.length;
    for (let i = 0; i < limit; i++) {
      game.makeMove(history[i]);
    }
    return game;
  }

  getLegalMoves(player: PlayerColor): Move[] {
    const moves: Move[] = [];
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        const piece = this.board[row][col];
        if (piece && piece.color === player) {
          const pseudoLegal = this.getPseudoLegalMoves(row, col);
          for (const m of pseudoLegal) {
            if (!this.wouldLeaveKingInCheck(m, player)) {
              moves.push(m);
            }
          }
        }
      }
    }
    return this.orderMoves(moves);
  }

  private orderMoves(moves: Move[]): Move[] {
    return moves.sort((a, b) => {
      let scoreA = 0;
      let scoreB = 0;

      const pieceA = this.board[a.from.row][a.from.col];
      const targetA = this.board[a.to.row][a.to.col];
      const pieceB = this.board[b.from.row][b.from.col];
      const targetB = this.board[b.to.row][b.to.col];

      if (targetA) scoreA = 10 * PIECE_VALUES[targetA.type] - PIECE_VALUES[pieceA!.type];
      if (targetB) scoreB = 10 * PIECE_VALUES[targetB.type] - PIECE_VALUES[pieceB!.type];

      if (pieceA?.type === 'p' && (a.to.row === 0 || a.to.row === 5)) scoreA += 800;
      if (pieceB?.type === 'p' && (b.to.row === 0 || b.to.row === 5)) scoreB += 800;

      return scoreB - scoreA;
    });
  }

  private getPseudoLegalMoves(row: number, col: number): Move[] {
    const piece = this.board[row][col];
    if (!piece) return [];

    const moves: Move[] = [];
    const color = piece.color;
    const opponent = color === 'white' ? 'black' : 'white';

    const addMove = (r: number, c: number) => {
      if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE) return false;
      const target = this.board[r][c];
      if (!target) {
        moves.push({ from: { row, col }, to: { row: r, col: c } });
        return true;
      } else if (target.color === opponent) {
        moves.push({ from: { row, col }, to: { row: r, col: c } });
        return false;
      }
      return false;
    };

    switch (piece.type) {
      case 'p':
        const dir = color === 'white' ? -1 : 1;
        const nextR = row + dir;
        if (nextR >= 0 && nextR < BOARD_SIZE) {
          if (!this.board[nextR][col]) {
            moves.push({ from: { row, col }, to: { row: nextR, col: col } });
          }
          for (const dc of [-1, 1]) {
            const nextC = col + dc;
            if (nextC >= 0 && nextC < BOARD_SIZE) {
              const target = this.board[nextR][nextC];
              if (target && target.color === opponent) {
                moves.push({ from: { row, col }, to: { row: nextR, col: nextC } });
              }
            }
          }
        }
        break;
      case 'r':
        this.projectSliding(row, col, [[1, 0], [-1, 0], [0, 1], [0, -1]], moves);
        break;
      case 'b':
        this.projectSliding(row, col, [[1, 1], [1, -1], [-1, 1], [-1, -1]], moves);
        break;
      case 'n':
        const jumps = [[2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]];
        for (const [dr, dc] of jumps) addMove(row + dr, col + dc);
        break;
      case 'q':
        this.projectSliding(row, col, [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]], moves);
        break;
      case 'k':
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            addMove(row + dr, col + dc);
          }
        }
        break;
    }
    return moves;
  }

  private projectSliding(row: number, col: number, dirs: number[][], moves: Move[]) {
    const piece = this.board[row][col]!;
    const opponent = piece.color === 'white' ? 'black' : 'white';

    for (const [dr, dc] of dirs) {
      let r = row + dr;
      let c = col + dc;
      while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE) {
        const target = this.board[r][c];
        if (!target) {
          moves.push({ from: { row, col }, to: { row: r, col: c } });
        } else {
          if (target.color === opponent) {
            moves.push({ from: { row, col }, to: { row: r, col: c } });
          }
          break;
        }
        r += dr;
        c += dc;
      }
    }
  }

  private wouldLeaveKingInCheck(move: Move, color: PlayerColor): boolean {
    const originalBoard = this.board.map(row => [...row]);
    const { from, to } = move;

    this.board[to.row][to.col] = this.board[from.row][from.col];
    this.board[from.row][from.col] = null;

    const inCheck = this.isInCheck(color);

    this.board = originalBoard;
    return inCheck;
  }

  isInCheck(color: PlayerColor): boolean {
    let kingPos: Position | null = null;
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const piece = this.board[r][c];
        if (piece && piece.type === 'k' && piece.color === color) {
          kingPos = { row: r, col: c };
          break;
        }
      }
    }

    if (!kingPos) return false;

    const opponent = color === 'white' ? 'black' : 'white';
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const piece = this.board[r][c];
        if (piece && piece.color === opponent) {
          const pseudoMoves = this.getPseudoLegalMoves(r, c);
          if (pseudoMoves.some(m => m.to.row === kingPos!.row && m.to.col === kingPos!.col)) {
            return true;
          }
        }
      }
    }
    return false;
  }

  makeMove(move: Move): boolean {
    const legalMoves = this.getLegalMoves(this.turn);
    const isLegal = legalMoves.some(m => 
      m.from.row === move.from.row && m.from.col === move.from.col &&
      m.to.row === move.to.row && m.to.col === move.to.col
    );

    if (!isLegal) return false;

    this.makeMoveInternal(move);
    this.history.push(move);
    this.positionHistory.push(this.getPositionHash());
    this.updateStatus();
    return true;
  }

  public makeMoveInternal(move: Move) {
    const piece = this.board[move.from.row][move.from.col];
    if (piece?.type === 'p') {
      if ((piece.color === 'white' && move.to.row === 0) || (piece.color === 'black' && move.to.row === BOARD_SIZE - 1)) {
        piece.type = 'q';
      }
    }
    this.board[move.to.row][move.to.col] = piece;
    this.board[move.from.row][move.from.col] = null;
    this.turn = this.turn === 'white' ? 'black' : 'white';
  }

  private updateStatus() {
    const legalMoves = this.getLegalMoves(this.turn);
    const inCheck = this.isInCheck(this.turn);

    if (legalMoves.length === 0) {
      this.isGameOver = true;
      if (inCheck) {
        this.status = `Checkmate! ${this.turn === 'white' ? 'Black' : 'White'} wins.`;
      } else {
        this.status = 'Draw! Stalemate.';
      }
    } else if (this.isInsufficientMaterial()) {
      this.isGameOver = true;
      this.status = 'Draw! Insufficient material.';
    } else if (this.isThreefoldRepetition()) {
      this.isGameOver = true;
      this.status = 'Draw! Threefold repetition.';
    } else {
      this.status = `${this.turn.charAt(0).toUpperCase() + this.turn.slice(1)} to move${inCheck ? ' (Check!)' : ''}`;
    }
  }

  isInsufficientMaterial(): boolean {
    const pieces: Piece[] = [];
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const p = this.board[r][c];
        if (p) pieces.push(p);
      }
    }
    if (pieces.length === 2) return true;
    if (pieces.length === 3) {
      const minorPieces = pieces.filter(p => p.type === 'n' || p.type === 'b');
      if (minorPieces.length === 1) return true;
    }
    return false;
  }

  isThreefoldRepetition(): boolean {
    const currentHash = this.getPositionHash();
    let count = 0;
    for (const hash of this.positionHistory) {
      if (hash === currentHash) count++;
    }
    return count >= 3;
  }

  getGamePhase(): 'opening' | 'endgame' {
    let materialCount = 0;
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const p = this.board[r][c];
        if (p && p.type !== 'k' && p.type !== 'p') materialCount++;
      }
    }
    return materialCount <= 4 ? 'endgame' : 'opening';
  }

  evaluate(): number {
    let score = 0;
    const phase = this.getGamePhase();
    let whiteMaterial = 0;
    let blackMaterial = 0;
    let whiteKingPos = { row: 0, col: 0 };
    let blackKingPos = { row: 0, col: 0 };

    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const piece = this.board[r][c];
        if (piece) {
          const val = PIECE_VALUES[piece.type];
          const isWhite = piece.color === 'white';
          
          if (isWhite) whiteMaterial += val; else blackMaterial += val;
          if (piece.type === 'k') {
            if (isWhite) whiteKingPos = { row: r, col: c }; else blackKingPos = { row: r, col: c };
          }

          let pstValue = 0;
          const pstRow = isWhite ? r : (BOARD_SIZE - 1 - r);
          const pstCol = c;

          switch (piece.type) {
            case 'p': pstValue = PAWN_PST[pstRow][pstCol]; break;
            case 'n': pstValue = KNIGHT_PST[pstRow][pstCol]; break;
            case 'b': pstValue = BISHOP_PST[pstRow][pstCol]; break;
            case 'r': pstValue = ROOK_PST[pstRow][pstCol]; break;
            case 'q': pstValue = QUEEN_PST[pstRow][pstCol]; break;
            case 'k': 
              pstValue = phase === 'endgame' ? KING_PST_ENDGAME[pstRow][pstCol] : KING_PST_OPENING[pstRow][pstCol]; 
              break;
          }
          
          const totalValue = val + pstValue;
          score += isWhite ? totalValue : -totalValue;
        }
      }
    }

    // Mop-up evaluation for endgame to avoid draws when winning
    if (phase === 'endgame') {
      if (whiteMaterial > blackMaterial + 200) {
        // White is winning: push black king to edge and bring white king closer
        score += this.evaluateMopUp(whiteKingPos, blackKingPos);
      } else if (blackMaterial > whiteMaterial + 200) {
        // Black is winning
        score -= this.evaluateMopUp(blackKingPos, whiteKingPos);
      }
    }

    return score;
  }

  private evaluateMopUp(winnerKing: Position, loserKing: Position): number {
    let mopUpScore = 0;
    // Push loser king to edge (center distance)
    const centerX = (BOARD_SIZE - 1) / 2;
    const centerY = (BOARD_SIZE - 1) / 2;
    const loserDistToCenter = Math.abs(loserKing.col - centerX) + Math.abs(loserKing.row - centerY);
    mopUpScore += loserDistToCenter * 10;

    // Bring winner king closer to loser king
    const distBetweenKings = Math.abs(winnerKing.col - loserKing.col) + Math.abs(winnerKing.row - loserKing.row);
    mopUpScore += (12 - distBetweenKings) * 5;

    return mopUpScore;
  }

  getBestMove(depth: number = 3): { move: Move; score: number } {
    const moves = this.getLegalMoves(this.turn);
    if (moves.length === 0) return { move: null as any, score: this.evaluate() };

    let bestMove = moves[0];
    let bestScore = this.turn === 'white' ? -Infinity : Infinity;

    for (const move of moves) {
      const cloned = this.clone();
      cloned.makeMoveInternal(move);
      cloned.positionHistory.push(cloned.getPositionHash());

      const score = this.minimax(cloned, depth - 1, -Infinity, Infinity, cloned.turn === 'white');
      
      if (this.turn === 'white') {
        if (score > bestScore) {
          bestScore = score;
          bestMove = move;
        }
      } else {
        if (score < bestScore) {
          bestScore = score;
          bestMove = move;
        }
      }
    }

    return { move: bestMove, score: bestScore };
  }

  private minimax(game: ChessGame, depth: number, alpha: number, beta: number, isMaximizing: boolean): number {
    if (depth === 0) return game.evaluate();

    if (game.isThreefoldRepetition()) {
      // Use contempt to discourage repeating positions if not forced
      return isMaximizing ? DRAW_CONTEMPT : -DRAW_CONTEMPT;
    }

    const moves = game.getLegalMoves(game.turn);
    
    if (moves.length === 0) {
      if (game.isInCheck(game.turn)) {
        return isMaximizing ? -CHECKMATE_VALUE - depth : CHECKMATE_VALUE + depth;
      }
      return isMaximizing ? DRAW_CONTEMPT : -DRAW_CONTEMPT;
    }

    if (isMaximizing) {
      let maxEval = -Infinity;
      for (const move of moves) {
        const cloned = game.clone();
        cloned.makeMoveInternal(move);
        cloned.positionHistory.push(cloned.getPositionHash());
        const evaluation = this.minimax(cloned, depth - 1, alpha, beta, false);
        maxEval = Math.max(maxEval, evaluation);
        alpha = Math.max(alpha, evaluation);
        if (beta <= alpha) break;
      }
      return maxEval;
    } else {
      let minEval = Infinity;
      for (const move of moves) {
        const cloned = game.clone();
        cloned.makeMoveInternal(move);
        cloned.positionHistory.push(cloned.getPositionHash());
        const evaluation = this.minimax(cloned, depth - 1, alpha, beta, true);
        minEval = Math.min(minEval, evaluation);
        beta = Math.min(beta, evaluation);
        if (beta <= alpha) break;
      }
      return minEval;
    }
  }

  exportToString(): string {
    return this.board.map(row => 
      row.map(p => {
        if (!p) return '.';
        const char = p.type === 'n' ? 'n' : p.type;
        return p.color === 'white' ? char.toUpperCase() : char.toLowerCase();
      }).join('')
    ).join('\n');
  }

  static toAlgebraic(move: Move): string {
    const files = ['a', 'b', 'c', 'd', 'e', 'f'];
    const from = `${files[move.from.col]}${BOARD_SIZE - move.from.row}`;
    const to = `${files[move.to.col]}${BOARD_SIZE - move.to.row}`;
    return `${from}${to}`;
  }

  static fromAlgebraic(notation: string): Move {
    const files = ['a', 'b', 'c', 'd', 'e', 'f'];
    const fromCol = files.indexOf(notation[0]);
    const fromRow = BOARD_SIZE - parseInt(notation[1]);
    const toCol = files.indexOf(notation[2]);
    const toRow = BOARD_SIZE - parseInt(notation[3]);
    return {
      from: { row: fromRow, col: fromCol },
      to: { row: toRow, col: toCol }
    };
  }
}
