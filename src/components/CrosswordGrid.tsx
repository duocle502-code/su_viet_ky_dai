import React, { useState, useEffect, useRef } from 'react';
import { CrosswordPuzzle, CrosswordWord } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { Lightbulb, Info, CheckCircle2, Trophy, BookOpen, ChevronDown, ChevronUp, X, Scroll, Sparkles, Eye, Unlock, GraduationCap, MapPin, Clock, ArrowRight, ArrowDown } from 'lucide-react';
import { getHistoryHint, getDetailedInfo } from '../services/gemini';
import { marked } from 'marked';
import Swal from 'sweetalert2';

interface CrosswordGridProps {
  puzzle: CrosswordPuzzle;
  apiKey: string;
  modelId: string;
  onComplete: (score: number) => void;
}

export default function CrosswordGrid({ puzzle, apiKey, modelId, onComplete }: CrosswordGridProps) {
  const [grid, setGrid] = useState<string[][]>([]);
  const [userInputs, setUserInputs] = useState<{ [key: string]: string }>({});
  const [selectedCell, setSelectedCell] = useState<{ r: number, c: number } | null>(null);
  const [direction, setDirection] = useState<'across' | 'down'>('across');
  const [correctWords, setCorrectWords] = useState<string[]>([]);
  const [hint, setHint] = useState<string | null>(null);
  const [loadingHint, setLoadingHint] = useState(false);
  const [detailedInfo, setDetailedInfo] = useState<string | null>(null);
  const [loadingInfo, setLoadingInfo] = useState(false);
  const [expandedExplanations, setExpandedExplanations] = useState<string[]>([]);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [aiExplanations, setAiExplanations] = useState<{ [wordId: string]: string }>({});
  const [loadingExplanationId, setLoadingExplanationId] = useState<string | null>(null);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [revealedWords, setRevealedWords] = useState<string[]>([]);

  // Initialize grid
  useEffect(() => {
    const maxR = Math.max(...puzzle.words.map(w => w.orientation === 'down' ? w.row + w.answer.length : w.row + 1));
    const maxC = Math.max(...puzzle.words.map(w => w.orientation === 'across' ? w.col + w.answer.length : w.col + 1));
    
    const newGrid = Array(maxR).fill(null).map(() => Array(maxC).fill(''));
    setGrid(newGrid);
    setUserInputs({});
    setCorrectWords([]);
    setExpandedExplanations([]);
    setAiExplanations({});
    setGameCompleted(false);
    setRevealedWords([]);
  }, [puzzle]);

  const getCellKey = (r: number, c: number) => `${r}-${c}`;

  const handleCellClick = (r: number, c: number) => {
    if (selectedCell?.r === r && selectedCell?.c === c) {
      setDirection(prev => prev === 'across' ? 'down' : 'across');
    } else {
      const wordsAtCell = puzzle.words.filter(w => {
        if (w.orientation === 'across') return r === w.row && c >= w.col && c < w.col + w.answer.length;
        return c === w.col && r >= w.row && r < w.row + w.answer.length;
      });
      if (wordsAtCell.length > 0) {
        if (!wordsAtCell.some(w => w.orientation === direction)) {
          setDirection(wordsAtCell[0].orientation);
        }
      }
      setSelectedCell({ r, c });
    }
  };

  const moveFocus = (dr: number, dc: number) => {
    if (!selectedCell) return;
    const nextR = selectedCell.r + dr;
    const nextC = selectedCell.c + dc;
    
    if (nextR >= 0 && nextR < grid.length && nextC >= 0 && nextC < grid[0].length) {
      if (isCellInWord(nextR, nextC)) {
        setSelectedCell({ r: nextR, c: nextC });
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!selectedCell) return;
    const { r, c } = selectedCell;

    if (e.key.length === 1 && e.key.match(/[a-z]/i)) {
      const key = getCellKey(r, c);
      setUserInputs(prev => ({ ...prev, [key]: e.key.toUpperCase() }));
      
      if (direction === 'across') moveFocus(0, 1);
      else moveFocus(1, 0);
      
    } else if (e.key === 'Backspace') {
      const key = getCellKey(r, c);
      const currentVal = userInputs[key];
      
      if (!currentVal) {
        if (direction === 'across') moveFocus(0, -1);
        else moveFocus(-1, 0);
      } else {
        setUserInputs(prev => ({ ...prev, [key]: '' }));
      }
    } else if (e.key === 'ArrowRight') moveFocus(0, 1);
    else if (e.key === 'ArrowLeft') moveFocus(0, -1);
    else if (e.key === 'ArrowDown') moveFocus(1, 0);
    else if (e.key === 'ArrowUp') moveFocus(-1, 0);
    else if (e.key === ' ') {
      setDirection(prev => prev === 'across' ? 'down' : 'across');
      e.preventDefault();
    }
  };

  const checkWord = (word: CrosswordWord) => {
    let isCorrect = true;
    for (let i = 0; i < word.answer.length; i++) {
      const r = word.orientation === 'down' ? word.row + i : word.row;
      const c = word.orientation === 'across' ? word.col + i : word.col;
      if (userInputs[getCellKey(r, c)] !== word.answer[i]) {
        isCorrect = false;
        break;
      }
    }
    
    if (isCorrect && !correctWords.includes(word.id)) {
      setCorrectWords(prev => [...prev, word.id]);
      // Auto-expand explanation
      setExpandedExplanations(prev => [...prev, word.id]);
      // Fetch AI explanation if not already cached
      fetchExplanationForWord(word);
      new Audio('https://assets.mixkit.co/active_storage/sfx/2000/success-bell-600.wav').play().catch(() => {});
    }
    return isCorrect;
  };

  const fetchExplanationForWord = async (word: CrosswordWord) => {
    // If word already has a static explanation, use it
    if (word.explanation) {
      setAiExplanations(prev => ({ ...prev, [word.id]: word.explanation! }));
      return;
    }
    // If already fetched or fetching, skip
    if (aiExplanations[word.id] || loadingExplanationId === word.id) return;
    if (!apiKey) return;
    
    setLoadingExplanationId(word.id);
    try {
      const info = await getDetailedInfo(word.answer, apiKey, modelId);
      setAiExplanations(prev => ({ ...prev, [word.id]: info }));
    } catch (error) {
      console.error(error);
      // Fallback to static explanation or generic text
      setAiExplanations(prev => ({ 
        ...prev, 
        [word.id]: `**${word.answer}** — ${word.clue}. Đây là một kiến thức lịch sử quan trọng cần ghi nhớ.` 
      }));
    } finally {
      setLoadingExplanationId(null);
    }
  };

  useEffect(() => {
    puzzle.words.forEach(w => checkWord(w));
  }, [userInputs]);

  useEffect(() => {
    if (correctWords.length === puzzle.words.length && puzzle.words.length > 0 && !gameCompleted) {
      setGameCompleted(true);
      const score = Math.round((correctWords.length / puzzle.words.length) * 100);
      onComplete(score);
      
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2013/success-fanfare-trumpets-618.wav');
      audio.play().catch(e => console.log('Audio play failed:', e));

      // Fetch AI explanations for any words that don't have one yet
      puzzle.words.forEach(w => {
        if (!aiExplanations[w.id] && !w.explanation) {
          fetchExplanationForWord(w);
        }
      });

      Swal.fire({
        title: '🎊 XUẤT SẮC! 🎊',
        html: `
          <div class="text-center p-4">
            <div class="mb-4 text-6xl">🏆</div>
            <h2 class="text-2xl font-bold text-blue-600 mb-2">Chúc mừng bạn!</h2>
            <p class="text-lg text-slate-600 mb-4">Bạn đã giải mã thành công toàn bộ ô chữ lịch sử này.</p>
            <div class="bg-blue-50 rounded-xl p-4 mb-4">
              <p class="text-sm text-blue-400 uppercase font-bold tracking-wider">Điểm số của bạn</p>
              <p class="text-5xl font-black text-blue-600">${score}</p>
            </div>
            <p class="text-emerald-600 font-medium text-sm">📖 Nhấn "Ôn tập kiến thức" để xem giải thích từng đáp án!</p>
            <p class="text-slate-400 italic text-xs mt-2">"Dân ta phải biết sử ta, cho tường gốc tích nước nhà Việt Nam."</p>
          </div>
        `,
        showConfirmButton: true,
        showCancelButton: true,
        confirmButtonText: '📖 Ôn tập kiến thức',
        cancelButtonText: 'Đóng',
        confirmButtonColor: '#059669',
        cancelButtonColor: '#94A3B8',
        width: '32rem',
        padding: '2rem',
        background: '#fff',
        backdrop: `
          rgba(0,0,123,0.4)
          url("https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJ6NnZ6NnZ6NnZ6NnZ6NnZ6NnZ6NnZ6NnZ6NnZ6NnZ6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/26tOZ42Mg6pbMubHW/giphy.gif")
          center center
          no-repeat
        `
      }).then((result) => {
        if (result.isConfirmed) {
          setShowReviewModal(true);
        }
      });
    }
  }, [correctWords]);

  const handleGetHint = async (word: CrosswordWord) => {
    if (!apiKey) {
      Swal.fire('Lỗi', 'Vui lòng nhập API Key trong phần cài đặt', 'error');
      return;
    }
    setLoadingHint(true);
    try {
      const aiHint = await getHistoryHint(word.answer, word.clue, apiKey, modelId);
      setHint(aiHint);
    } catch (error: any) {
      Swal.fire('Lỗi', error.message, 'error');
    } finally {
      setLoadingHint(false);
    }
  };

  const toggleExplanation = (wordId: string) => {
    setExpandedExplanations(prev => 
      prev.includes(wordId) 
        ? prev.filter(id => id !== wordId)
        : [...prev, wordId]
    );
  };

  const revealWord = (word: CrosswordWord) => {
    if (revealedWords.includes(word.id)) return;
    // Fill in the answer
    const newInputs = { ...userInputs };
    for (let i = 0; i < word.answer.length; i++) {
      const r = word.orientation === 'down' ? word.row + i : word.row;
      const c = word.orientation === 'across' ? word.col + i : word.col;
      newInputs[getCellKey(r, c)] = word.answer[i];
    }
    setUserInputs(newInputs);
    setRevealedWords(prev => [...prev, word.id]);
    setExpandedExplanations(prev => [...prev, word.id]);
    // Fetch explanation if needed
    if (!aiExplanations[word.id] && word.explanation) {
      setAiExplanations(prev => ({ ...prev, [word.id]: word.explanation! }));
    } else if (!aiExplanations[word.id] && apiKey) {
      fetchExplanationForWord(word);
    }
  };

  const revealAllWords = () => {
    puzzle.words.forEach(w => {
      if (!correctWords.includes(w.id) && !revealedWords.includes(w.id)) {
        revealWord(w);
      }
    });
  };

  const getExplanationForWord = (word: CrosswordWord): string | null => {
    return aiExplanations[word.id] || word.explanation || null;
  };

  const isCellInWord = (r: number, c: number) => {
    return puzzle.words.some(w => {
      if (w.orientation === 'across') {
        return r === w.row && c >= w.col && c < w.col + w.answer.length;
      } else {
        return c === w.col && r >= w.row && r < w.row + w.answer.length;
      }
    });
  };

  const getWordNumber = (r: number, c: number) => {
    const acrossWords = puzzle.words.filter(w => w.orientation === 'across');
    const downWords = puzzle.words.filter(w => w.orientation === 'down');
    const acrossWord = acrossWords.find(w => w.row === r && w.col === c);
    if (acrossWord) {
      return acrossWords.indexOf(acrossWord) + 1;
    }
    const downWord = downWords.find(w => w.row === r && w.col === c);
    if (downWord) {
      return downWords.indexOf(downWord) + 1;
    }
    return null;
  };

  // Sub-component for review modal word cards
  const ReviewWordCard = ({ word: w, idx, label }: { word: CrosswordWord, idx: number, label: string }) => {
    const isSolved = correctWords.includes(w.id);
    const isRevealed = revealedWords.includes(w.id);
    const hasAnswer = isSolved || isRevealed;
    const explanation = getExplanationForWord(w);
    const isLoadingThis = loadingExplanationId === w.id;

    return (
      <motion.div
        key={w.id}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: idx * 0.08 }}
        className={cn(
          "rounded-2xl border overflow-hidden transition-all",
          isSolved 
            ? "border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-teal-50/80"
            : isRevealed
            ? "border-amber-200 bg-gradient-to-br from-amber-50/80 to-orange-50/80"
            : "border-slate-200 bg-slate-50/80"
        )}
      >
        {/* Word header */}
        <div className="px-5 py-4 flex items-start gap-4">
          <div className={cn(
            "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-sm font-black",
            isSolved 
              ? "bg-emerald-500 text-white"
              : isRevealed
              ? "bg-amber-500 text-white"
              : "bg-slate-200 text-slate-400"
          )}>
            {label}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={cn(
                "text-base font-bold tracking-widest px-3 py-0.5 rounded-md",
                isSolved 
                  ? "bg-emerald-100 text-emerald-700"
                  : isRevealed
                  ? "bg-amber-100 text-amber-700"
                  : "bg-slate-200 text-slate-400"
              )}>
                {hasAnswer ? w.answer : '? '.repeat(w.answer.length).trim()}
              </span>
              {isSolved && (
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              )}
              {isRevealed && !isSolved && (
                <span className="text-[10px] font-medium text-amber-500 bg-amber-100 px-2 py-0.5 rounded-full">Đã mở</span>
              )}
            </div>
            <p className="text-sm text-slate-600 mt-1.5">
              <span className="font-medium text-slate-400">Gợi ý:</span> {w.clue}
            </p>
            <p className="text-[10px] text-slate-400 uppercase mt-1">
              {w.orientation === 'across' ? 'Ngang' : 'Dọc'} • {w.answer.length} chữ cái
            </p>
          </div>
        </div>

        {/* Explanation section */}
        {hasAnswer && (
          <div className="px-5 pb-4">
            <div className={cn(
              "rounded-xl p-4 border shadow-sm",
              isSolved 
                ? "bg-white/90 border-emerald-100/80" 
                : "bg-white/90 border-amber-100/80"
            )}>
              <div className="flex items-center gap-1.5 mb-3">
                <div className="w-5 h-5 rounded-md bg-amber-100 flex items-center justify-center">
                  <Sparkles className="w-3 h-3 text-amber-600" />
                </div>
                <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider">
                  Giải thích chi tiết
                </span>
              </div>
              {isLoadingThis ? (
                <div className="flex items-center gap-3 py-4">
                  <div className="w-5 h-5 border-2 border-emerald-300 border-t-emerald-600 rounded-full animate-spin" />
                  <span className="text-sm text-slate-400">Đang tải giải thích từ AI...</span>
                </div>
              ) : explanation ? (
                <div 
                  className="text-sm text-slate-700 leading-relaxed prose prose-sm prose-slate max-w-none prose-headings:text-emerald-800 prose-strong:text-slate-800"
                  dangerouslySetInnerHTML={{ __html: marked.parse(explanation) as string }}
                />
              ) : (
                <p className="text-sm text-slate-400 italic py-2">
                  Thêm API Key trong cài đặt để nhận giải thích chi tiết từ AI.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Locked state for unsolved - with reveal button */}
        {!hasAnswer && (
          <div className="px-5 pb-4">
            <div className="bg-slate-100/80 rounded-xl p-4 text-center border border-dashed border-slate-200">
              {gameCompleted ? (
                <button
                  onClick={() => revealWord(w)}
                  className="text-xs text-amber-600 font-medium flex items-center justify-center gap-1.5 hover:text-amber-700 transition-colors mx-auto"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Nhấn để xem đáp án & giải thích
                </button>
              ) : (
                <p className="text-xs text-slate-400 italic flex items-center justify-center gap-1.5">
                  🔒 Giải đúng để mở giải thích
                </p>
              )}
            </div>
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <>
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <div className="flex-1 glass-card p-6 rounded-2xl overflow-auto w-full">
          <div 
            className="grid gap-px mx-auto pt-4 pl-8"
            style={{ 
              gridTemplateColumns: `repeat(${grid[0]?.length || 0}, minmax(0, 1fr))`,
              width: 'fit-content'
            }}
            onKeyDown={handleKeyDown}
            tabIndex={0}
          >
            {grid.map((row, r) => (
              row.map((_, c) => {
                const inWord = isCellInWord(r, c);
                const isDownWord = puzzle.words.some(w => 
                  w.orientation === 'down' && c === w.col && r >= w.row && r < w.row + w.answer.length
                );
                const wordNum = getWordNumber(r, c);
                const isSelected = selectedCell?.r === r && selectedCell?.c === c;
                const isCorrect = puzzle.words.some(w => {
                  if (correctWords.includes(w.id)) {
                    if (w.orientation === 'across') return r === w.row && c >= w.col && c < w.col + w.answer.length;
                    return c === w.col && r >= w.row && r < w.row + w.answer.length;
                  }
                  return false;
                });

                return (
                  <div
                    key={getCellKey(r, c)}
                    onClick={() => inWord && handleCellClick(r, c)}
                    className={cn(
                      "crossword-cell",
                      !inWord && "empty",
                      inWord && "bg-white cursor-pointer hover:bg-slate-50",
                      inWord && isDownWord && "down-word",
                      isSelected && "active",
                      isCorrect && "correct"
                    )}
                  >
                    {wordNum && <span className="crossword-number">{wordNum}</span>}
                    {userInputs[getCellKey(r, c)]}
                  </div>
                );
              })
            ))}
          </div>
        </div>

        <div className="w-full lg:w-96 space-y-4">
          {/* Progress indicator */}
          <div className="glass-card p-4 rounded-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tiến độ</span>
              <span className="text-sm font-bold text-slate-700">{correctWords.length}/{puzzle.words.length}</span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <motion.div 
                className="h-full rounded-full"
                style={{ background: 'linear-gradient(to right, #4A90E2, #059669)' }}
                initial={{ width: 0 }}
                animate={{ width: `${(correctWords.length / puzzle.words.length) * 100}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            </div>
          </div>

          {/* Clue list with inline explanations */}
          <div className="glass-card p-4 rounded-xl">
            <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              Danh sách gợi ý
            </h3>
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
              {/* Section header: Across */}
              {puzzle.words.some(w => w.orientation === 'across') && (
                <div className="flex items-center gap-2 pt-1 pb-1">
                  <ArrowRight className="w-4 h-4 text-blue-500" />
                  <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Hàng ngang</span>
                  <div className="flex-1 h-px bg-blue-100" />
                </div>
              )}
              {puzzle.words
                .filter(w => w.orientation === 'across')
                .map((w, idx) => {
                  const isSolved = correctWords.includes(w.id);
                  const isRevealed = revealedWords.includes(w.id);
                  const hasAnswer = isSolved || isRevealed;
                  const isExpanded = expandedExplanations.includes(w.id);
                  const explanation = getExplanationForWord(w);
                  const isLoadingThis = loadingExplanationId === w.id;

                  return (
                    <div 
                      key={w.id} 
                      className={cn(
                        "rounded-xl border transition-all duration-300 overflow-hidden",
                        isSolved 
                          ? "bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200 shadow-sm"
                          : isRevealed
                          ? "bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200 shadow-sm"
                          : "bg-slate-50 border-slate-200"
                      )}
                    >
                      {/* Clue header */}
                      <div className="p-3">
                        <div className="flex justify-between items-start gap-2">
                          <span className={cn(
                            "font-bold text-sm shrink-0",
                            isSolved ? "text-emerald-500" : isRevealed ? "text-amber-500" : "text-slate-400"
                          )}>
                            #{idx + 1}
                          </span>
                          <div className="flex-1">
                            <p className={cn(
                              "text-sm font-medium",
                              isSolved ? "text-emerald-800" : isRevealed ? "text-amber-800" : "text-slate-700"
                            )}>
                              {w.clue}
                            </p>
                            <p className="text-[10px] text-slate-400 uppercase mt-1">
                              {w.orientation === 'across' ? 'Ngang' : 'Dọc'} • {w.answer.length} chữ cái
                            </p>
                            {/* Show the answer after solving or revealing */}
                            {hasAnswer && (
                              <motion.div
                                initial={{ opacity: 0, y: -5 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-1.5 flex items-center gap-1.5"
                              >
                                <span className={cn(
                                  "text-xs font-bold px-2 py-0.5 rounded-md tracking-widest",
                                  isSolved ? "text-emerald-600 bg-emerald-100" : "text-amber-600 bg-amber-100"
                                )}>
                                  {w.answer}
                                </span>
                                {isRevealed && !isSolved && (
                                  <span className="text-[9px] text-amber-500 font-medium">Đã mở đáp án</span>
                                )}
                              </motion.div>
                            )}
                          </div>
                          {hasAnswer ? (
                            <button
                              onClick={() => toggleExplanation(w.id)}
                              className={cn(
                                "flex items-center gap-1 p-1 rounded-lg transition-colors shrink-0",
                                isSolved ? "hover:bg-emerald-100 text-emerald-500" : "hover:bg-amber-100 text-amber-500"
                              )}
                              title="Xem giải thích"
                            >
                              <BookOpen className="w-4 h-4" />
                              {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                            </button>
                          ) : (
                            <div className="flex items-center gap-1">
                              {gameCompleted && (
                                <button 
                                  onClick={() => revealWord(w)}
                                  className="p-1 hover:bg-amber-100 rounded text-amber-500 transition-colors"
                                  title="Xem đáp án & giải thích"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                              )}
                              <button 
                                onClick={() => handleGetHint(w)}
                                disabled={loadingHint}
                                className="p-1 hover:bg-blue-100 rounded text-blue-500 transition-colors"
                                title="Gợi ý AI"
                              >
                                <Lightbulb className={cn("w-4 h-4", loadingHint && "animate-pulse")} />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Expandable explanation */}
                      <AnimatePresence>
                        {hasAnswer && isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: 'easeInOut' }}
                            className="overflow-hidden"
                          >
                            <div className="px-3 pb-3 pt-0">
                              <div className={cn(
                                "rounded-lg p-3 border",
                                isSolved ? "bg-white/80 border-emerald-100" : "bg-white/80 border-amber-100"
                              )}>
                                <div className="flex items-center gap-1.5 mb-2">
                                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                                  <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">
                                    Giải thích lịch sử
                                  </span>
                                </div>
                                {isLoadingThis ? (
                                  <div className="flex items-center gap-2 py-2">
                                    <div className="w-4 h-4 border-2 border-emerald-300 border-t-emerald-600 rounded-full animate-spin" />
                                    <span className="text-xs text-slate-400">Đang tải giải thích...</span>
                                  </div>
                                ) : explanation ? (
                                  <div 
                                    className="text-sm text-slate-700 leading-relaxed prose prose-sm prose-slate max-w-none"
                                    dangerouslySetInnerHTML={{ __html: marked.parse(explanation) as string }}
                                  />
                                ) : (
                                  <p className="text-sm text-slate-500 italic">
                                    Chưa có giải thích. Thêm API Key để nhận giải thích từ AI.
                                  </p>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}

              {/* Section header: Down */}
              {puzzle.words.some(w => w.orientation === 'down') && (
                <div className="flex items-center gap-2 pt-3 pb-1">
                  <ArrowDown className="w-4 h-4 text-purple-500" />
                  <span className="text-xs font-bold text-purple-600 uppercase tracking-wider">Hàng dọc</span>
                  <div className="flex-1 h-px bg-purple-100" />
                </div>
              )}
              {puzzle.words
                .filter(w => w.orientation === 'down')
                .map((w, idx) => {
                  const isSolved = correctWords.includes(w.id);
                  const isRevealed = revealedWords.includes(w.id);
                  const hasAnswer = isSolved || isRevealed;
                  const isExpanded = expandedExplanations.includes(w.id);
                  const explanation = getExplanationForWord(w);
                  const isLoadingThis = loadingExplanationId === w.id;

                  return (
                    <div 
                      key={w.id} 
                      className={cn(
                        "rounded-xl border transition-all duration-300 overflow-hidden",
                        isSolved 
                          ? "bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200 shadow-sm"
                          : isRevealed
                          ? "bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200 shadow-sm"
                          : "bg-slate-50 border-slate-200"
                      )}
                    >
                      {/* Clue header */}
                      <div className="p-3">
                        <div className="flex justify-between items-start gap-2">
                          <span className={cn(
                            "font-bold text-sm shrink-0",
                            isSolved ? "text-emerald-500" : isRevealed ? "text-amber-500" : "text-purple-400"
                          )}>
                            ↓{idx + 1}
                          </span>
                          <div className="flex-1">
                            <p className={cn(
                              "text-sm font-medium",
                              isSolved ? "text-emerald-800" : isRevealed ? "text-amber-800" : "text-slate-700"
                            )}>
                              {w.clue}
                            </p>
                            <p className="text-[10px] text-slate-400 uppercase mt-1">
                              Dọc • {w.answer.length} chữ cái
                            </p>
                            {/* Show the answer after solving or revealing */}
                            {hasAnswer && (
                              <motion.div
                                initial={{ opacity: 0, y: -5 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-1.5 flex items-center gap-1.5"
                              >
                                <span className={cn(
                                  "text-xs font-bold px-2 py-0.5 rounded-md tracking-widest",
                                  isSolved ? "text-emerald-600 bg-emerald-100" : "text-amber-600 bg-amber-100"
                                )}>
                                  {w.answer}
                                </span>
                                {isRevealed && !isSolved && (
                                  <span className="text-[9px] text-amber-500 font-medium">Đã mở đáp án</span>
                                )}
                              </motion.div>
                            )}
                          </div>
                          {hasAnswer ? (
                            <button
                              onClick={() => toggleExplanation(w.id)}
                              className={cn(
                                "flex items-center gap-1 p-1 rounded-lg transition-colors shrink-0",
                                isSolved ? "hover:bg-emerald-100 text-emerald-500" : "hover:bg-amber-100 text-amber-500"
                              )}
                              title="Xem giải thích"
                            >
                              <BookOpen className="w-4 h-4" />
                              {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                            </button>
                          ) : (
                            <div className="flex items-center gap-1">
                              {gameCompleted && (
                                <button 
                                  onClick={() => revealWord(w)}
                                  className="p-1 hover:bg-amber-100 rounded text-amber-500 transition-colors"
                                  title="Xem đáp án & giải thích"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                              )}
                              <button 
                                onClick={() => handleGetHint(w)}
                                disabled={loadingHint}
                                className="p-1 hover:bg-blue-100 rounded text-blue-500 transition-colors"
                                title="Gợi ý AI"
                              >
                                <Lightbulb className={cn("w-4 h-4", loadingHint && "animate-pulse")} />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Expandable explanation */}
                      <AnimatePresence>
                        {hasAnswer && isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: 'easeInOut' }}
                            className="overflow-hidden"
                          >
                            <div className="px-3 pb-3 pt-0">
                              <div className={cn(
                                "rounded-lg p-3 border",
                                isSolved ? "bg-white/80 border-emerald-100" : "bg-white/80 border-amber-100"
                              )}>
                                <div className="flex items-center gap-1.5 mb-2">
                                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                                  <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">
                                    Giải thích lịch sử
                                  </span>
                                </div>
                                {isLoadingThis ? (
                                  <div className="flex items-center gap-2 py-2">
                                    <div className="w-4 h-4 border-2 border-emerald-300 border-t-emerald-600 rounded-full animate-spin" />
                                    <span className="text-xs text-slate-400">Đang tải giải thích...</span>
                                  </div>
                                ) : explanation ? (
                                  <div 
                                    className="text-sm text-slate-700 leading-relaxed prose prose-sm prose-slate max-w-none"
                                    dangerouslySetInnerHTML={{ __html: marked.parse(explanation) as string }}
                                  />
                                ) : (
                                  <p className="text-sm text-slate-500 italic">
                                    Chưa có giải thích. Thêm API Key để nhận giải thích từ AI.
                                  </p>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Hint panel */}
          <AnimatePresence>
            {hint && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="glass-card p-4 rounded-xl bg-blue-50/50 border-blue-100"
              >
                <div>
                  <h4 className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <Lightbulb className="w-3 h-3" /> Gợi ý từ AI
                  </h4>
                  <p className="text-sm text-slate-700 italic">"{hint}"</p>
                  <button 
                    onClick={() => setHint(null)}
                    className="text-[10px] text-blue-500 mt-2 hover:underline"
                  >
                    Đóng gợi ý
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Review button - show when at least 1 word is solved */}
          {/* Reveal all button - show after game is complete but not all words are solved/revealed */}
          {gameCompleted && (correctWords.length + revealedWords.length) < puzzle.words.length && (
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={revealAllWords}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-sm transition-all shadow-lg hover:shadow-xl"
              style={{ 
                background: 'linear-gradient(135deg, #D97706 0%, #F59E0B 100%)',
                color: 'white'
              }}
            >
              <Unlock className="w-4 h-4" />
              Mở tất cả đáp án & giải thích
            </motion.button>
          )}

          {/* Review button */}
          {(correctWords.length > 0 || revealedWords.length > 0) && (
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={() => setShowReviewModal(true)}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-sm transition-all shadow-lg hover:shadow-xl"
              style={{ 
                background: 'linear-gradient(135deg, #059669 0%, #0D9488 100%)',
                color: 'white'
              }}
            >
              <Scroll className="w-4 h-4" />
              Ôn tập kiến thức ({correctWords.length + revealedWords.length} từ)
            </motion.button>
          )}
        </div>
      </div>

      {/* Review All Explanations Modal */}
      <AnimatePresence>
        {showReviewModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={() => setShowReviewModal(false)}
          >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
            
            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative w-full max-w-3xl max-h-[85vh] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="shrink-0 px-6 py-5 border-b border-slate-100" style={{ background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 50%, #f0fdfa 100%)' }}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #059669 0%, #0D9488 100%)' }}>
                      <GraduationCap className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-800">Ôn Tập Kiến Thức Lịch Sử</h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {puzzle.title} • {correctWords.length} giải đúng{revealedWords.length > 0 ? ` • ${revealedWords.length} đã mở` : ''} / {puzzle.words.length} từ
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowReviewModal(false)}
                    className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
                  >
                    <X className="w-5 h-5 text-slate-400" />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                {/* Topic Introduction */}
                <div className="rounded-2xl p-5 border border-blue-100" style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #F0F9FF 50%, #ECFEFF 100%)' }}>
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4 text-blue-500" />
                    <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Tổng quan chủ đề</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-1">{puzzle.title}</h3>
                  <p className="text-sm text-slate-600">
                    Dưới đây là giải thích chi tiết cho từng đáp án trong bộ ô chữ. Hãy đọc kỹ để nắm vững kiến thức lịch sử!
                  </p>
                  <div className="flex items-center gap-4 mt-3">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-xs text-emerald-600 font-medium">{correctWords.length} giải đúng</span>
                    </div>
                    {revealedWords.length > 0 && (
                      <div className="flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5 text-amber-500" />
                        <span className="text-xs text-amber-600 font-medium">{revealedWords.length} đã mở</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-xs text-slate-500 font-medium">{puzzle.words.length} từ tổng cộng</span>
                    </div>
                  </div>
                </div>

                {/* Section: Across words */}
                {puzzle.words.some(w => w.orientation === 'across') && (
                  <div className="flex items-center gap-2 pt-1 pb-1">
                    <ArrowRight className="w-4 h-4 text-blue-500" />
                    <span className="text-sm font-bold text-blue-600 uppercase tracking-wider">Hàng ngang</span>
                    <div className="flex-1 h-px bg-blue-100" />
                  </div>
                )}
                {puzzle.words
                  .filter(w => w.orientation === 'across')
                  .map((w, idx) => (
                    <ReviewWordCard key={w.id} word={w} idx={idx} label={`${idx + 1}`} />
                  ))}

                {/* Section: Down words */}
                {puzzle.words.some(w => w.orientation === 'down') && (
                  <div className="flex items-center gap-2 pt-3 pb-1">
                    <ArrowDown className="w-4 h-4 text-purple-500" />
                    <span className="text-sm font-bold text-purple-600 uppercase tracking-wider">Hàng dọc</span>
                    <div className="flex-1 h-px bg-purple-100" />
                  </div>
                )}
                {puzzle.words
                  .filter(w => w.orientation === 'down')
                  .map((w, idx) => (
                    <ReviewWordCard key={w.id} word={w} idx={idx} label={`↓${idx + 1}`} />
                  ))}

                {/* Motivational footer */}
                {correctWords.length === puzzle.words.length && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="text-center py-6 space-y-2"
                  >
                    <div className="text-4xl">🎓</div>
                    <p className="text-lg font-bold text-slate-700">Tuyệt vời! Bạn đã nắm vững kiến thức!</p>
                    <p className="text-sm text-slate-400 italic max-w-md mx-auto">
                      "Ôn cố tri tân" - Học hỏi từ quá khứ để hiểu rõ hiện tại và tương lai.
                    </p>
                  </motion.div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="shrink-0 px-6 py-4 border-t border-slate-100 bg-slate-50/80 flex justify-end">
                <button
                  onClick={() => setShowReviewModal(false)}
                  className="px-6 py-2.5 bg-slate-800 text-white rounded-xl font-bold text-sm hover:bg-slate-700 transition-colors shadow-lg"
                >
                  Đóng
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
