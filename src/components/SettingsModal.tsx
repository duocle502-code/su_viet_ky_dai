import React, { useState } from 'react';
import { Settings, Eye, EyeOff, Save, Info } from 'lucide-react';
import { GEMINI_MODELS } from '../constants';
import { AppSettings } from '../types';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import dayjs from 'dayjs';

interface SettingsModalProps {
  settings: AppSettings;
  onSave: (settings: AppSettings) => void;
  onClose: () => void;
}

export default function SettingsModal({ settings, onSave, onClose }: SettingsModalProps) {
  const [localSettings, setLocalSettings] = useState<AppSettings>({ ...settings });
  const [showKey, setShowKey] = useState(false);

  const handleSave = () => {
    onSave(localSettings);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
      >
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Settings className="w-5 h-5 text-slate-500" />
            Cài đặt ứng dụng
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            &times;
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              Gemini API Key
              <a 
                href="https://aistudio.google.com/app/apikey" 
                target="_blank" 
                rel="noreferrer"
                className="text-blue-500 hover:underline text-[10px] font-normal"
              >
                (Lấy key tại đây)
              </a>
            </label>
            <div className="relative">
              <input
                type={showKey ? "text" : "password"}
                value={localSettings.geminiApiKey}
                onChange={(e) => setLocalSettings({ ...localSettings, geminiApiKey: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all pr-10"
                placeholder="Nhập API Key của bạn..."
              />
              <button 
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <p className="text-[10px] text-slate-400 flex items-start gap-1">
              <Info size={12} className="shrink-0 mt-0.5" />
              API Key được lưu trữ an toàn trong LocalStorage của trình duyệt.
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Mô hình AI</label>
            <select
              value={localSettings.selectedModel}
              onChange={(e) => setLocalSettings({ ...localSettings, selectedModel: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
            >
              {GEMINI_MODELS.map(model => (
                <option key={model.id} value={model.id}>{model.name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
            <span className="text-sm font-medium text-slate-700">Âm thanh</span>
            <button 
              onClick={() => setLocalSettings({ ...localSettings, soundEnabled: !localSettings.soundEnabled })}
              className={cn(
                "w-12 h-6 rounded-full transition-colors relative",
                localSettings.soundEnabled ? "bg-blue-500" : "bg-slate-300"
              )}
            >
              <div className={cn(
                "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                localSettings.soundEnabled ? "right-1" : "left-1"
              )} />
            </button>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h3 className="text-sm font-bold text-slate-700">Dữ liệu</h3>
            <div className="flex gap-2">
              <button 
                onClick={() => {
                  const data = {
                    settings: localStorage.getItem('history_crossword_settings'),
                    progress: localStorage.getItem('history_crossword_progress'),
                    sessions: localStorage.getItem('history_crossword_sessions')
                  };
                  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `su-viet-ky-dai-backup-${dayjs().format('YYYY-MM-DD')}.json`;
                  a.click();
                }}
                className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
              >
                Xuất dữ liệu
              </button>
              <label className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-2 cursor-pointer">
                Nhập dữ liệu
                <input 
                  type="file" 
                  accept=".json" 
                  className="hidden" 
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      try {
                        const data = JSON.parse(event.target?.result as string);
                        if (data.settings) localStorage.setItem('history_crossword_settings', data.settings);
                        if (data.progress) localStorage.setItem('history_crossword_progress', data.progress);
                        if (data.sessions) localStorage.setItem('history_crossword_sessions', data.sessions);
                        window.location.reload();
                      } catch (err) {
                        alert('Lỗi định dạng file!');
                      }
                    };
                    reader.readAsText(file);
                  }}
                />
              </label>
            </div>
          </div>
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3">
          <button 
            onClick={onClose}
            className="flex-1 px-4 py-2 rounded-lg border border-slate-200 font-medium text-slate-600 hover:bg-white transition-all"
          >
            Hủy
          </button>
          <button 
            onClick={handleSave}
            className="flex-1 px-4 py-2 rounded-lg gradient-bg text-white font-bold shadow-md hover:opacity-90 transition-all flex items-center justify-center gap-2"
          >
            <Save size={18} />
            Lưu cài đặt
          </button>
        </div>
      </motion.div>
    </div>
  );
}
