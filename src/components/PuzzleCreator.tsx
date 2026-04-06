import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Save, Play, Layout, Type, AlignLeft, HelpCircle } from 'lucide-react';
import { CrosswordPuzzle, CrosswordWord, Difficulty } from '../types';
import { SUBJECTS } from '../constants';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';
import Swal from 'sweetalert2';

interface PuzzleCreatorProps {
  onSave: (puzzle: CrosswordPuzzle) => void;
  onPreview: (puzzle: CrosswordPuzzle) => void;
}

export default function PuzzleCreator({ onSave, onPreview }: PuzzleCreatorProps) {
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.EASY);
  const [subjectId, setSubjectId] = useState(SUBJECTS[0].id);
  const [words, setWords] = useState<Partial<CrosswordWord>[]>([
    { id: '1', answer: '', clue: '', row: 0, col: 0, orientation: 'across' }
  ]);

  const addWord = () => {
    setWords([...words, { 
      id: Date.now().toString(), 
      answer: '', 
      clue: '', 
      row: 0, 
      col: 0, 
      orientation: 'across' 
    }]);
  };

  const removeWord = (id: string) => {
    if (words.length === 1) return;
    setWords(words.filter(w => w.id !== id));
  };

  const updateWord = (id: string, field: keyof CrosswordWord, value: any) => {
    setWords(words.map(w => w.id === id ? { ...w, [field]: value } : w));
  };

  const validateAndGetPuzzle = (): CrosswordPuzzle | null => {
    if (!title.trim()) {
      Swal.fire('Lỗi', 'Vui lòng nhập tiêu đề ô chữ', 'error');
      return null;
    }

    const validWords: CrosswordWord[] = [];
    for (const w of words) {
      if (!w.answer?.trim() || !w.clue?.trim()) {
        Swal.fire('Lỗi', 'Vui lòng điền đầy đủ đáp án và gợi ý cho tất cả các từ', 'error');
        return null;
      }
      validWords.push({
        id: w.id!,
        answer: w.answer.toUpperCase().trim(),
        clue: w.clue.trim(),
        row: Number(w.row),
        col: Number(w.col),
        orientation: w.orientation as 'across' | 'down',
        explanation: w.explanation
      });
    }

    return {
      id: Date.now().toString(),
      subjectId,
      title,
      difficulty,
      words: validWords
    };
  };

  const handleSave = () => {
    const puzzle = validateAndGetPuzzle();
    if (puzzle) {
      onSave(puzzle);
      Swal.fire('Thành công', 'Ô chữ đã được lưu vào danh sách của bạn', 'success');
    }
  };

  const handlePreview = () => {
    const puzzle = validateAndGetPuzzle();
    if (puzzle) {
      onPreview(puzzle);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Tạo Ô Chữ Mới</h2>
          <p className="text-slate-500">Thiết kế bộ ô chữ lịch sử của riêng bạn</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handlePreview}
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-all"
          >
            <Play size={18} />
            Xem thử
          </button>
          <button 
            onClick={handleSave}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all"
          >
            <Save size={18} />
            Lưu ô chữ
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Basic Info */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card p-6 rounded-2xl space-y-4">
            <h3 className="font-bold flex items-center gap-2 text-slate-700">
              <Layout size={18} className="text-blue-500" />
              Thông tin chung
            </h3>
            
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase">Tiêu đề</label>
              <input 
                type="text" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ví dụ: Các vị vua triều Lý"
                className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase">Chủ đề</label>
              <select 
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
              >
                {SUBJECTS.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase">Độ khó</label>
              <div className="flex gap-2">
                {Object.values(Difficulty).map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={cn(
                      "flex-1 py-2 rounded-lg text-xs font-bold border transition-all",
                      difficulty === d 
                        ? "bg-blue-50 border-blue-500 text-blue-600" 
                        : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"
                    )}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="glass-card p-6 rounded-2xl bg-blue-50/50 border-blue-100">
            <h4 className="font-bold text-sm text-blue-700 mb-2 flex items-center gap-2">
              <HelpCircle size={16} />
              Mẹo thiết kế
            </h4>
            <ul className="text-xs text-blue-600 space-y-2 list-disc pl-4">
              <li>Đảm bảo các từ giao nhau tại cùng một chữ cái.</li>
              <li>Hàng dọc (Down) nên là từ khóa chính của bài học.</li>
              <li>Sử dụng tọa độ (Hàng, Cột) để định vị từ trên lưới.</li>
              <li>Ô (0, 0) là ô góc trên cùng bên trái.</li>
            </ul>
          </div>
        </div>

        {/* Words List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold flex items-center gap-2 text-slate-700">
              <Type size={18} className="text-blue-500" />
              Danh sách từ vựng
            </h3>
            <button 
              onClick={addWord}
              className="flex items-center gap-1 text-sm font-bold text-blue-600 hover:bg-blue-50 px-3 py-1 rounded-lg transition-all"
            >
              <Plus size={16} />
              Thêm từ
            </button>
          </div>

          <div className="space-y-4">
            {words.map((word, index) => (
              <motion.div 
                layout
                key={word.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-card p-4 rounded-2xl border-slate-200 hover:border-blue-200 transition-all relative group"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-4 space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Đáp án</label>
                    <input 
                      type="text"
                      value={word.answer}
                      onChange={(e) => updateWord(word.id!, 'answer', e.target.value)}
                      placeholder="VD: VANLANG"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold uppercase"
                    />
                  </div>
                  <div className="md:col-span-8 space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Gợi ý câu hỏi</label>
                    <input 
                      type="text"
                      value={word.clue}
                      onChange={(e) => updateWord(word.id!, 'clue', e.target.value)}
                      placeholder="VD: Tên quốc gia đầu tiên của người Việt"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    />
                  </div>
                  <div className="md:col-span-3 space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Hướng</label>
                    <select 
                      value={word.orientation}
                      onChange={(e) => updateWord(word.id!, 'orientation', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                    >
                      <option value="across">Ngang</option>
                      <option value="down">Dọc</option>
                    </select>
                  </div>
                  <div className="md:col-span-2 space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Hàng</label>
                    <input 
                      type="number"
                      value={word.row}
                      onChange={(e) => updateWord(word.id!, 'row', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    />
                  </div>
                  <div className="md:col-span-2 space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Cột</label>
                    <input 
                      type="number"
                      value={word.col}
                      onChange={(e) => updateWord(word.id!, 'col', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    />
                  </div>
                  <div className="md:col-span-5 space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                      <AlignLeft size={10} /> Giải thích (AI sẽ dùng cái này)
                    </label>
                    <input 
                      type="text"
                      value={word.explanation || ''}
                      onChange={(e) => updateWord(word.id!, 'explanation', e.target.value)}
                      placeholder="Thông tin thêm về từ khóa..."
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    />
                  </div>
                </div>

                <button 
                  onClick={() => removeWord(word.id!)}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-red-100 text-red-500 rounded-full flex items-center justify-center hover:bg-red-500 hover:text-white transition-all opacity-0 group-hover:opacity-100 shadow-sm"
                >
                  <Trash2 size={12} />
                </button>
              </motion.div>
            ))}
          </div>

          <button 
            onClick={addWord}
            className="w-full py-4 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 hover:text-blue-500 hover:border-blue-200 hover:bg-blue-50/30 transition-all flex items-center justify-center gap-2 font-bold"
          >
            <Plus size={20} />
            Thêm từ khóa mới
          </button>
        </div>
      </div>
    </div>
  );
}
