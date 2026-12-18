"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { ChessGame, BOARD_SIZE, Position, Move, PieceType, PlayerColor } from '@/lib/chess-logic';
import Piece, { PieceSetStyle } from './Piece';
import { cn } from '@/lib/utils';
import { Trophy, Star, History, RotateCcw, AlertCircle, Scale } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { translations, Language } from '@/lib/translations';

interface BoardProps {
  game: ChessGame;
  onMove: (move: Move) => void;
  hintMove?: Move | null;
  headSkin?: PieceSetStyle;
  bodySkin?: PieceSetStyle;
  baseSkin?: PieceSetStyle;
  onPieceSelect?: (type: PieceType, color: PlayerColor) => void;
  isInspectMode?: boolean;
  showVictory?: boolean;
  onReview?: () => void;
  onNewGame?: () => void;
  lang?: Language;
}

const VictoryOverlay: React.FC<{
  status: string;
  isWhiteWin: boolean;
  isBlackWin: boolean;
  onNewGame?: () => void;
  onReview?: () => void;
  t: any;
}> = ({ status, isWhiteWin, isBlackWin, onNewGame, onReview, t }) => (
  <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/60 backdrop-blur-md animate-in fade-in duration-700">
    <div className="flex flex-col items-center scale-up-center animate-in zoom-in-95 duration-500 px-6 text-center">
      <div className="relative mb-6">
        {isWhiteWin ? (
          <>
            <Trophy className="w-20 h-20 sm:w-24 sm:h-24 text-primary drop-shadow-[0_0_40px_rgba(255,191,0,0.9)] animate-bounce" />
            <Star className="absolute -top-2 -right-2 w-8 h-8 text-white fill-white animate-pulse" />
            <Star className="absolute -bottom-2 -left-2 w-6 h-6 text-white fill-white animate-pulse delay-150" />
          </>
        ) : isBlackWin ? (
          <AlertCircle className="w-20 h-20 sm:w-24 sm:h-24 text-destructive drop-shadow-[0_0_40px_rgba(var(--destructive),0.5)]" />
        ) : (
          <Scale className="w-20 h-20 sm:w-24 sm:h-24 text-muted-foreground drop-shadow-[0_0_40px_rgba(255,255,255,0.2)]" />
        )}
      </div>
      
      <div className={cn(
        "px-8 py-3 rounded-full font-black text-xl sm:text-2xl uppercase tracking-[0.25em] border-2 transform -rotate-1 mb-8 shadow-2xl",
        isWhiteWin ? "bg-primary text-primary-foreground border-white/30 shadow-primary/40" : 
        isBlackWin ? "bg-destructive text-destructive-foreground border-white/20 shadow-destructive/40" :
        "bg-secondary text-secondary-foreground border-white/10 shadow-black/40"
      )}>
        {isWhiteWin ? t.overlay_victory : isBlackWin ? t.overlay_defeat : t.overlay_draw}
      </div>
      
      <div className="flex flex-col gap-3 w-full max-w-[200px]">
        <Button 
          onClick={onNewGame}
          className="w-full bg-primary text-white hover:bg-primary/90 font-black uppercase text-[10px] sm:text-xs tracking-widest px-6 py-2.5 rounded-full shadow-2xl transition-transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
        >
          <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          {t.replay}
        </Button>
        
        <Button 
          onClick={onReview}
          variant="outline"
          className="w-full bg-white/10 border-white/20 text-white hover:bg-white/20 font-black uppercase text-[10px] sm:text-xs tracking-widest px-6 py-2.5 rounded-full shadow-2xl transition-transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
        >
          <History className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          {t.review_game}
        </Button>
      </div>
    </div>
  </div>
);

const CoordinateLabels: React.FC<{ row: number; col: number; isDark: boolean }> = ({ row, col, isDark }) => (
  <>
    {col === 0 && (
      <span className={cn(
        "absolute top-0.5 left-1 text-[8px] font-black opacity-30 transition-opacity group-hover:opacity-50 pointer-events-none",
        isDark ? "text-slate-400" : "text-slate-600"
      )}>
        {BOARD_SIZE - row}
      </span>
    )}
    {row === BOARD_SIZE - 1 && (
      <span className={cn(
        "absolute bottom-0.5 right-1 text-[8px] font-black opacity-30 transition-opacity group-hover:opacity-50 pointer-events-none",
        isDark ? "text-slate-400" : "text-slate-600"
      )}>
        {String.fromCharCode(97 + col).toUpperCase()}
      </span>
    )}
  </>
);

const Board: React.FC<BoardProps> = ({ 
  game, 
  onMove, 
  hintMove, 
  headSkin = 'geometric',
  bodySkin = 'geometric',
  baseSkin = 'geometric',
  onPieceSelect,
  isInspectMode = false,
  showVictory = false,
  onReview,
  onNewGame,
  lang = 'en'
}) => {
  const [selectedSquare, setSelectedSquare] = useState<Position | null>(null);
  const [legalMovesFromSelected, setLegalMovesFromSelected] = useState<Position[]>([]);

  const t = translations[lang];
  const lastMove = game.history.length > 0 ? game.history[game.history.length - 1] : null;

  const checkSquare = useMemo(() => {
    if (game.isGameOver) return null;
    if (game.isInCheck(game.turn)) {
      for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
          const piece = game.board[row][col];
          if (piece && piece.type === 'k' && piece.color === game.turn) {
            return { row, col };
          }
        }
      }
    }
    return null;
  }, [game]);

  const checkmateSquare = useMemo(() => {
    if (game.isGameOver && game.status.toLowerCase().includes('checkmate')) {
      for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
          const piece = game.board[row][col];
          if (piece && piece.type === 'k' && piece.color === game.turn) {
            return { row, col };
          }
        }
      }
    }
    return null;
  }, [game]);

  const activePieces = useMemo(() => {
    const list: { piece: any; row: number; col: number }[] = [];
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const p = game.board[r][c];
        if (p) list.push({ piece: p, row: r, col: c });
      }
    }
    return list;
  }, [game]);

  useEffect(() => {
    if (selectedSquare) {
      const moves = game.getLegalMoves(game.turn)
        .filter(m => m.from.row === selectedSquare.row && m.from.col === selectedSquare.col)
        .map(m => m.to);
      setLegalMovesFromSelected(moves);
    } else {
      setLegalMovesFromSelected([]);
    }
  }, [selectedSquare, game]);

  const handleSquareClick = (row: number, col: number) => {
    const piece = game.board[row][col];
    
    if (isInspectMode || game.isGameOver) {
      if (piece) onPieceSelect?.(piece.type, piece.color);
      return;
    }

    if (selectedSquare) {
      const isLegal = legalMovesFromSelected.some(m => m.row === row && m.col === col);
      if (isLegal) {
        onMove({ from: selectedSquare, to: { row, col } });
        setSelectedSquare(null);
      } else {
        if (piece && piece.color === game.turn) {
          setSelectedSquare({ row, col });
        } else {
          setSelectedSquare(null);
        }
      }
    } else {
      if (piece && piece.color === game.turn) {
        setSelectedSquare({ row, col });
      }
    }
  };

  const handleDragStart = (e: React.DragEvent, row: number, col: number) => {
    if (game.isGameOver || isInspectMode) {
      e.preventDefault();
      return;
    }
    const piece = game.board[row][col];
    if (piece && piece.color === game.turn) {
      setSelectedSquare({ row, col });
      e.dataTransfer.setData("text/plain", JSON.stringify({ row, col }));
      e.dataTransfer.effectAllowed = "move";
    } else {
      e.preventDefault();
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!isInspectMode) e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, row: number, col: number) => {
    e.preventDefault();
    if (isInspectMode) return;
    const data = e.dataTransfer.getData("text/plain");
    try {
      const fromPos = JSON.parse(data) as Position;
      if (fromPos) {
        const isLegal = game.getLegalMoves(game.turn).some(m => 
          m.from.row === fromPos.row && m.from.col === fromPos.col &&
          m.to.row === row && m.to.col === col
        );
        if (isLegal) {
          onMove({ from: fromPos, to: { row, col } });
        }
      }
    } catch (err) {
      console.error("Move sync failed", err);
    }
    setSelectedSquare(null);
  };

  const getSquareCenter = (pos: Position) => ({
    x: ((pos.col + 0.5) * 100) / BOARD_SIZE,
    y: ((pos.row + 0.5) * 100) / BOARD_SIZE,
  });

  const isWhiteWin = game.isGameOver && game.status.toLowerCase().includes('white wins');
  const isBlackWin = game.isGameOver && game.status.toLowerCase().includes('black wins');

  return (
    <div 
      onContextMenu={(e) => e.preventDefault()}
      className={cn(
        "relative aspect-square select-none rounded-xl sm:rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] border-4 sm:border-[12px] border-card/80 bg-card ring-1 ring-white/10 group touch-none mx-auto transition-all duration-300",
        "h-full w-auto portrait:h-auto portrait:w-full max-h-full max-w-full"
      )}
    >
      <div className="chess-board-grid w-full h-full absolute inset-0">
        {Array.from({ length: BOARD_SIZE }).map((_, row) =>
          Array.from({ length: BOARD_SIZE }).map((_, col) => {
            const isDark = (row + col) % 2 === 1;
            const isSelected = selectedSquare?.row === row && selectedSquare?.col === col;
            const isLegalDest = legalMovesFromSelected.some(m => m.row === row && m.col === col);
            const isHint = hintMove && ((hintMove.from.row === row && hintMove.from.col === col) || (hintMove.to.row === row && hintMove.to.col === col));
            const isLastMoveFrom = lastMove?.from.row === row && lastMove?.from.col === col;
            const isLastMoveTo = lastMove?.to.row === row && lastMove?.to.col === col;
            const isCheck = checkSquare?.row === row && checkSquare?.col === col;
            const isCheckmate = checkmateSquare?.row === row && checkmateSquare?.col === col;
            const piece = game.board[row][col];

            return (
              <div
                key={`sq-${row}-${col}`}
                onClick={() => handleSquareClick(row, col)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, row, col)}
                className={cn(
                  "relative transition-all duration-300 overflow-hidden",
                  isDark ? "square-dark" : "square-light",
                  isSelected && !isInspectMode && "square-highlight",
                  isHint && "square-hint animate-pulse-glow",
                  isCheck && "square-check",
                  isCheckmate && "square-checkmate",
                  (isLastMoveFrom || isLastMoveTo) && !isSelected && !isHint && !isCheck && !isCheckmate && "bg-primary/10",
                  isInspectMode && piece && "hover:bg-accent/10 cursor-help"
                )}
              >
                <CoordinateLabels row={row} col={col} isDark={isDark} />
                {isCheck && (
                  <div className="absolute top-0.5 right-0.5 bg-destructive text-destructive-foreground text-[8px] font-black rounded-full w-3.5 h-3.5 flex items-center justify-center animate-bounce shadow-lg border border-white/20 z-40">!</div>
                )}
                {isCheckmate && (
                  <div className="absolute inset-0 flex items-center justify-center z-40">
                    <Star className="w-6 h-6 text-primary fill-primary animate-spin" />
                  </div>
                )}
                {isLastMoveTo && !game.isGameOver && <div className="landing-pulse-aura" />}
                {isLegalDest && !isInspectMode && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className={cn(
                      "rounded-full transition-all duration-500",
                      piece ? "w-[92%] h-[92%] border-[2px] border-accent/40 animate-pulse scale-100" : "w-2.5 h-2.5 bg-accent/40 shadow-[0_0_8px_rgba(96,222,222,0.4)]"
                    )} />
                  </div>
                )}
                <div className="absolute inset-0 border border-white/[0.02] pointer-events-none" />
              </div>
            );
          })
        )}
      </div>

      <div className="absolute inset-0 pointer-events-none">
        {activePieces.map(({ piece, row, col }, index) => {
          const isSelected = selectedSquare?.row === row && selectedSquare?.col === col;
          const isCheck = checkSquare?.row === row && checkSquare?.col === col;
          const isCheckmate = checkmateSquare?.row === row && checkmateSquare?.col === col;
          const isLastMovedPiece = lastMove?.to.row === row && lastMove?.to.col === col;

          return (
            <div
              key={piece.id}
              draggable={!game.isGameOver && !isInspectMode && piece.color === game.turn}
              onDragStart={(e) => handleDragStart(e, row, col)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, row, col)}
              onClick={() => handleSquareClick(row, col)}
              style={{
                position: 'absolute',
                top: `${(row * 100) / BOARD_SIZE}%`,
                left: `${(col * 100) / BOARD_SIZE}%`,
                width: `${100 / BOARD_SIZE}%`,
                height: `${100 / BOARD_SIZE}%`,
                transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                zIndex: isSelected ? 40 : 20,
                // Add staggered delay for the initial deployment
                animationDelay: game.history.length === 0 ? `${index * 20}ms` : '0ms'
              }}
              className={cn(
                "p-0.5 flex items-end justify-center piece-interactive-lift pointer-events-auto",
                isInspectMode ? "cursor-help" : (!game.isGameOver && piece.color === game.turn ? "cursor-grab active:cursor-grabbing" : "cursor-default"),
                isSelected && !isInspectMode ? "scale-105 drop-shadow-2xl" : "scale-100 drop-shadow-lg",
                isCheck || isCheckmate ? "animate-check-piece" : "",
                game.isGameOver && !isCheckmate ? "grayscale-[0.3]" : "",
                game.history.length === 0 && "animate-piece-deploy",
                isLastMovedPiece && !game.isGameOver && "animate-piece-landed"
              )}
            >
              <div className="w-full h-full pointer-events-none">
                <Piece 
                  type={piece.type} 
                  color={piece.color} 
                  headStyle={headSkin} 
                  bodyStyle={bodySkin} 
                  baseStyle={baseSkin} 
                />
              </div>
            </div>
          );
        })}
      </div>

      {showVictory && game.isGameOver && (
        <VictoryOverlay 
          status={game.status}
          isWhiteWin={isWhiteWin}
          isBlackWin={isBlackWin}
          onNewGame={onNewGame}
          onReview={onReview}
          t={t}
        />
      )}

      {lastMove && !game.isGameOver && (
        <svg className="absolute inset-0 pointer-events-none z-30 w-full h-full overflow-visible drop-shadow-[0_0_8px_rgba(46,117,184,0.4)]">
          <defs>
            <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill="hsl(var(--primary))" className="opacity-70" />
            </marker>
          </defs>
          <line
            x1={`${getSquareCenter(lastMove.from).x}%`}
            y1={`${getSquareCenter(lastMove.from).y}%`}
            x2={`${getSquareCenter(lastMove.to).x}%`}
            y2={`${getSquareCenter(lastMove.to).y}%`}
            stroke="hsl(var(--primary))"
            strokeWidth="2.5"
            strokeLinecap="round"
            markerEnd="url(#arrowhead)"
            className="opacity-60 tactical-arrow-line animate-in fade-in duration-500"
          />
        </svg>
      )}
    </div>
  );
};

export default Board;