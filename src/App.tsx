import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  History, 
  Trophy, 
  Settings as SettingsIcon, 
  BarChart3, 
  PlusCircle, 
  ChevronRight,
  BookOpen,
  Calendar,
  Zap,
  Award,
  Trash2
} from 'lucide-react';
import { SUBJECTS, DEMO_PUZZLES } from './constants';
import { AppSettings, UserProgress, GameSession, CrosswordPuzzle } from './types';
import CrosswordGrid from './components/CrosswordGrid';
import SettingsModal from './components/SettingsModal';
import PuzzleCreator from './components/PuzzleCreator';
import { cn } from './lib/utils';
import dayjs from 'dayjs';

export default function App() {
  // State
  const [view, setView] = useState<'home' | 'game' | 'stats' | 'teacher' | 'selection'>('home');
  const [selectedPuzzle, setSelectedPuzzle] = useState<CrosswordPuzzle | null>(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  
  const [customPuzzles, setCustomPuzzles] = useState<CrosswordPuzzle[]>(() => {
    const saved = localStorage.getItem('history_crossword_custom_puzzles');
    return saved ? JSON.parse(saved) : [];
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('history_crossword_settings');
    return saved ? JSON.parse(saved) : {
      theme: 'light',
      soundEnabled: true,
      autoSave: true,
      geminiApiKey: '',
      selectedModel: 'gemini-3-flash-preview'
    };
  });

  const [progress, setProgress] = useState<UserProgress>(() => {
    const saved = localStorage.getItem('history_crossword_progress');
    return saved ? JSON.parse(saved) : {
      totalAttempts: 0,
      averageScore: 0,
      streakDays: 0,
      weakTopics: [],
      medals: []
    };
  });

  const [sessions, setSessions] = useState<GameSession[]>(() => {
    const saved = localStorage.getItem('history_crossword_sessions');
    return saved ? JSON.parse(saved) : [];
  });

  // Effects
  useEffect(() => {
    localStorage.setItem('history_crossword_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('history_crossword_progress', JSON.stringify(progress));
  }, [progress]);

  useEffect(() => {
    localStorage.setItem('history_crossword_sessions', JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem('history_crossword_custom_puzzles', JSON.stringify(customPuzzles));
  }, [customPuzzles]);

  // Handlers
  const handleSelectSubject = (subjectId: string) => {
    setSelectedSubjectId(subjectId);
    setView('selection');
  };

  const handleStartPuzzle = (puzzle: CrosswordPuzzle) => {
    setSelectedPuzzle(puzzle);
    setView('game');
  };

  const handleSaveCustomPuzzle = (puzzle: CrosswordPuzzle) => {
    setCustomPuzzles(prev => [puzzle, ...prev]);
    setView('home');
  };

  const handleDeleteCustomPuzzle = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCustomPuzzles(prev => prev.filter(p => p.id !== id));
  };

  const handleGameComplete = (score: number) => {
    if (!selectedPuzzle) return;

    const newSession: GameSession = {
      id: Date.now().toString(),
      puzzleId: selectedPuzzle.id,
      subjectId: selectedPuzzle.subjectId,
      score,
      totalWords: selectedPuzzle.words.length,
      correctWords: Math.round((score / 100) * selectedPuzzle.words.length),
      timeSpent: 0, // Could add a timer
      date: new Date().toISOString()
    };

    const newSessions = [newSession, ...sessions];
    setSessions(newSessions);

    const totalScore = newSessions.reduce((acc, s) => acc + s.score, 0);
    setProgress(prev => ({
      ...prev,
      totalAttempts: prev.totalAttempts + 1,
      averageScore: Math.round(totalScore / newSessions.length),
      medals: score === 100 ? [...new Set([...prev.medals, 'Gold'])] : prev.medals
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 glass-card border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer" 
            onClick={() => setView('home')}
          >
            <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center shadow-lg">
              <History className="text-white w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold gradient-text hidden sm:block">Sử Việt Kỳ Đài</h1>
          </div>

          <nav className="flex items-center gap-1 sm:gap-4">
            <button 
              onClick={() => setView('home')}
              className={cn(
                "p-2 rounded-lg transition-all flex items-center gap-2",
                view === 'home' ? "bg-blue-50 text-blue-600" : "text-slate-500 hover:bg-slate-100"
              )}
            >
              <BookOpen size={20} />
              <span className="text-sm font-medium hidden md:block">Khám phá</span>
            </button>
            <button 
              onClick={() => setView('stats')}
              className={cn(
                "p-2 rounded-lg transition-all flex items-center gap-2",
                view === 'stats' ? "bg-blue-50 text-blue-600" : "text-slate-500 hover:bg-slate-100"
              )}
            >
              <BarChart3 size={20} />
              <span className="text-sm font-medium hidden md:block">Tiến độ</span>
            </button>
            <button 
              onClick={() => setView('teacher')}
              className={cn(
                "p-2 rounded-lg transition-all flex items-center gap-2",
                view === 'teacher' ? "bg-blue-50 text-blue-600" : "text-slate-500 hover:bg-slate-100"
              )}
            >
              <PlusCircle size={20} />
              <span className="text-sm font-medium hidden md:block">Tạo mới</span>
            </button>
            <div className="w-px h-6 bg-slate-200 mx-1" />
            <button 
              onClick={() => setShowSettings(true)}
              className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-all relative"
            >
              <SettingsIcon size={20} />
              {!settings.geminiApiKey && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
              )}
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <section className="text-center space-y-4 max-w-2xl mx-auto">
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  Học Lịch Sử Qua <span className="gradient-text">Ô Chữ Thông Minh</span>
                </h2>
                <p className="text-slate-500 text-lg">
                  Kết hợp giải trí và kiến thức, được hỗ trợ bởi trí tuệ nhân tạo Gemini để mang lại trải nghiệm học tập cá nhân hóa.
                </p>
              </section>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {SUBJECTS.map((subject) => (
                  <motion.div
                    key={subject.id}
                    whileHover={{ y: -5 }}
                    className="glass-card p-6 rounded-2xl cursor-pointer hover:shadow-xl transition-all group"
                    onClick={() => handleSelectSubject(subject.id)}
                  >
                    <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">
                      {subject.icon}
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">{subject.name}</h3>
                    <p className="text-sm text-slate-500 mb-4 line-clamp-2">{subject.description}</p>
                    <div className="flex items-center justify-between mt-auto">
                      <span className="text-xs font-medium text-slate-400 bg-slate-100 px-2 py-1 rounded-full">
                        {subject.questionsCount} câu hỏi
                      </span>
                      <ChevronRight className="text-blue-500 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </motion.div>
                ))}
              </div>

              {customPuzzles.length > 0 && (
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                      <PlusCircle className="text-blue-500" />
                      Ô chữ của bạn
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {customPuzzles.map((puzzle) => (
                      <motion.div
                        key={puzzle.id}
                        whileHover={{ y: -5 }}
                        className="glass-card p-6 rounded-2xl cursor-pointer hover:shadow-xl transition-all group relative"
                        onClick={() => handleStartPuzzle(puzzle)}
                      >
                        <button 
                          onClick={(e) => handleDeleteCustomPuzzle(puzzle.id, e)}
                          className="absolute top-2 right-2 p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 size={14} />
                        </button>
                        <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">
                          🧩
                        </div>
                        <h3 className="text-lg font-bold text-slate-800 mb-1 line-clamp-1">{puzzle.title}</h3>
                        <p className="text-xs text-slate-400 mb-4">
                          {SUBJECTS.find(s => s.id === puzzle.subjectId)?.name} • {puzzle.difficulty}
                        </p>
                        <div className="flex items-center justify-between mt-auto">
                          <span className="text-[10px] font-bold text-blue-500 bg-blue-50 px-2 py-0.5 rounded-full uppercase">
                            {puzzle.words.length} từ
                          </span>
                          <ChevronRight className="text-blue-500 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </section>
              )}

              {/* Quick Stats Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-card p-6 rounded-2xl flex items-center gap-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center text-orange-600">
                    <Zap size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Chuỗi ngày học</p>
                    <p className="text-2xl font-bold text-slate-800">{progress.streakDays} ngày</p>
                  </div>
                </div>
                <div className="glass-card p-6 rounded-2xl flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
                    <Trophy size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Điểm trung bình</p>
                    <p className="text-2xl font-bold text-slate-800">{progress.averageScore}%</p>
                  </div>
                </div>
                <div className="glass-card p-6 rounded-2xl flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
                    <Award size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Huy chương</p>
                    <p className="text-2xl font-bold text-slate-800">{progress.medals.length} cái</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {view === 'selection' && selectedSubjectId && (
            <motion.div 
              key="selection"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between">
                <div>
                  <button 
                    onClick={() => setView('home')}
                    className="text-sm text-blue-500 hover:underline flex items-center gap-1 mb-2"
                  >
                    &larr; Quay lại
                  </button>
                  <h2 className="text-2xl font-bold text-slate-800">
                    {SUBJECTS.find(s => s.id === selectedSubjectId)?.name}
                  </h2>
                  <p className="text-slate-500">Chọn mức độ và bộ ô chữ bạn muốn thử thách</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {DEMO_PUZZLES.filter(p => p.subjectId === selectedSubjectId).length === 0 && (
                  <div className="col-span-full py-12 text-center glass-card rounded-2xl">
                    <p className="text-slate-400">Chưa có bộ ô chữ nào cho chủ đề này. Đang cập nhật!</p>
                  </div>
                )}
                {DEMO_PUZZLES.filter(p => p.subjectId === selectedSubjectId).map((puzzle) => (
                  <motion.div
                    key={puzzle.id}
                    whileHover={{ scale: 1.02 }}
                    className="glass-card p-6 rounded-2xl cursor-pointer hover:shadow-xl transition-all border-l-4 border-l-blue-500"
                    onClick={() => handleStartPuzzle(puzzle)}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <span className={cn(
                        "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase",
                        puzzle.difficulty === 'Dễ' ? "bg-emerald-100 text-emerald-600" :
                        puzzle.difficulty === 'Trung bình' ? "bg-orange-100 text-orange-600" :
                        "bg-red-100 text-red-600"
                      )}>
                        {puzzle.difficulty}
                      </span>
                      <span className="text-xs text-slate-400">{puzzle.words.length} câu hỏi</span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 mb-2">{puzzle.title}</h3>
                    <p className="text-sm text-slate-500 mb-4 line-clamp-2">
                      Bắt đầu hành trình khám phá những kiến thức thú vị về chủ đề này.
                    </p>
                    <div className="flex items-center text-blue-600 font-bold text-sm">
                      Bắt đầu ngay <ChevronRight size={16} className="ml-1" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {view === 'game' && selectedPuzzle && (
            <motion.div 
              key="game"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <button 
                    onClick={() => setView('home')}
                    className="text-sm text-blue-500 hover:underline flex items-center gap-1 mb-2"
                  >
                    &larr; Quay lại
                  </button>
                  <h2 className="text-2xl font-bold text-slate-800">{selectedPuzzle.title}</h2>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Độ khó</p>
                  <span className={cn(
                    "text-sm font-bold px-3 py-1 rounded-full",
                    selectedPuzzle.difficulty === 'Dễ' ? "bg-emerald-100 text-emerald-600" :
                    selectedPuzzle.difficulty === 'Trung bình' ? "bg-orange-100 text-orange-600" :
                    "bg-red-100 text-red-600"
                  )}>
                    {selectedPuzzle.difficulty}
                  </span>
                </div>
              </div>

              <CrosswordGrid 
                puzzle={selectedPuzzle} 
                apiKey={settings.geminiApiKey}
                modelId={settings.selectedModel}
                onComplete={handleGameComplete}
              />
            </motion.div>
          )}

          {view === 'stats' && (
            <motion.div 
              key="stats"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <h2 className="text-2xl font-bold text-slate-800">Thống kê cá nhân</h2>
              
              <div className="glass-card rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                  <h3 className="font-bold text-lg">Lịch sử làm bài</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold">
                      <tr>
                        <th className="px-6 py-4">Ngày</th>
                        <th className="px-6 py-4">Chủ đề</th>
                        <th className="px-6 py-4">Điểm số</th>
                        <th className="px-6 py-4">Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {sessions.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                            Chưa có dữ liệu làm bài. Hãy bắt đầu giải ô chữ ngay!
                          </td>
                        </tr>
                      ) : (
                        sessions.map(session => (
                          <tr key={session.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4 text-sm text-slate-600">
                              {dayjs(session.date).format('DD/MM/YYYY HH:mm')}
                            </td>
                            <td className="px-6 py-4 text-sm font-medium text-slate-800">
                              {SUBJECTS.find(s => s.id === session.subjectId)?.name || 'N/A'}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                                  <div 
                                    className="h-full gradient-bg" 
                                    style={{ width: `${session.score}%` }}
                                  />
                                </div>
                                <span className="text-sm font-bold text-slate-700">{session.score}%</span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className={cn(
                                "text-[10px] font-bold px-2 py-1 rounded-full uppercase",
                                session.score >= 80 ? "bg-emerald-100 text-emerald-600" :
                                session.score >= 50 ? "bg-orange-100 text-orange-600" :
                                "bg-red-100 text-red-600"
                              )}>
                                {session.score >= 80 ? 'Xuất sắc' : session.score >= 50 ? 'Đạt' : 'Cần cố gắng'}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {view === 'teacher' && (
            <PuzzleCreator 
              onSave={handleSaveCustomPuzzle}
              onPreview={(puzzle) => {
                setSelectedPuzzle(puzzle);
                setView('game');
              }}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="py-8 border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-2">
          <p className="text-sm text-slate-500 font-medium">
            © 2026 Sử Việt Kỳ Đài - Nền tảng học tập Lịch sử số hóa
          </p>
          <div className="flex justify-center gap-4 text-xs text-slate-400">
            <a href="#" className="hover:text-blue-500">Điều khoản</a>
            <a href="#" className="hover:text-blue-500">Bảo mật</a>
            <a href="#" className="hover:text-blue-500">Liên hệ</a>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {showSettings && (
        <SettingsModal 
          settings={settings}
          onSave={setSettings}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
