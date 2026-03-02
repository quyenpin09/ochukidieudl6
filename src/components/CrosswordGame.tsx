import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HelpCircle, CheckCircle2, Trophy, RotateCcw, ChevronRight, Info, Lightbulb } from 'lucide-react';
import { CROSSWORD_DATA, KEYWORD, CrosswordRow } from '../types';

const CrosswordGame: React.FC = () => {
  const [solvedRows, setSolvedRows] = useState<number[]>([]);
  const [selectedRowId, setSelectedRowId] = useState<number | null>(null);
  const [inputs, setInputs] = useState<{ [key: number]: string }>({});
  const [showKeyword, setShowKeyword] = useState(false);
  const [keywordInput, setKeywordInput] = useState("");
  const [isGameWon, setIsGameWon] = useState(false);
  const [shakeRow, setShakeRow] = useState<number | null>(null);

  // Normalize string for comparison (remove accents and spaces)
  const normalize = (str: string) => {
    return str
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toUpperCase()
      .replace(/\s/g, "");
  };

  const handleInputChange = (rowId: number, value: string) => {
    setInputs(prev => ({ ...prev, [rowId]: value.toUpperCase() }));
  };

  // Sound effects using Web Audio API for reliability
  const playSound = (type: 'correct' | 'wrong' | 'victory') => {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;

    if (type === 'correct') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.1); // A5
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (type === 'wrong') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.linearRampToValueAtTime(100, now + 0.2);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (type === 'victory') {
      // Simple fanfare
      [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g);
        g.connect(ctx.destination);
        o.type = 'triangle';
        o.frequency.setValueAtTime(freq, now + i * 0.1);
        g.gain.setValueAtTime(0.1, now + i * 0.1);
        g.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.4);
        o.start(now + i * 0.1);
        o.stop(now + i * 0.1 + 0.4);
      });
    }
  };

  const checkRow = (rowId: number) => {
    const row = CROSSWORD_DATA.find(r => r.id === rowId);
    if (!row) return;

    const currentInput = normalize(inputs[rowId] || "");
    const correctOutput = normalize(row.answer);

    if (currentInput === correctOutput) {
      if (!solvedRows.includes(rowId)) {
        setSolvedRows(prev => [...prev, rowId]);
        playSound('correct');
      }
      setSelectedRowId(null);
    } else {
      setShakeRow(rowId);
      playSound('wrong');
      setTimeout(() => setShakeRow(null), 500);
    }
  };

  const [keywordStatus, setKeywordStatus] = useState<'idle' | 'wrong' | 'correct'>('idle');

  const handleKeywordSubmit = () => {
    if (!keywordInput.trim()) return;
    
    if (normalize(keywordInput) === normalize(KEYWORD)) {
      setIsGameWon(true);
      setShowKeyword(true);
      setKeywordStatus('correct');
      playSound('victory');
      // Solve all rows if keyword is guessed
      setSolvedRows(CROSSWORD_DATA.map(r => r.id));
    } else {
      // Shake effect and sound for wrong keyword
      setShakeRow(-1);
      setKeywordStatus('wrong');
      playSound('wrong');
      setTimeout(() => {
        setShakeRow(null);
        setKeywordStatus('idle');
      }, 1000);
    }
  };

  const resetGame = () => {
    setSolvedRows([]);
    setSelectedRowId(null);
    setInputs({});
    setShowKeyword(false);
    setKeywordInput("");
    setIsGameWon(false);
  };

  const selectedRow = useMemo(() => 
    CROSSWORD_DATA.find(r => r.id === selectedRowId), 
    [selectedRowId]
  );

  const progress = (solvedRows.length / CROSSWORD_DATA.length) * 100;

  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col items-center p-4 md:p-8 font-sans">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-4xl mb-8 text-center"
      >
        <h1 className="text-4xl md:text-6xl font-display font-bold tracking-tighter text-white mb-2">
          Ô CHỮ <span className="text-emerald-500">KỲ DIỆU</span>
        </h1>
        <p className="text-neutral-400 text-sm md:text-base uppercase tracking-widest font-medium">
          Địa lý 6 • Chương 4: Khí hậu & Biến đổi khí hậu
        </p>
      </motion.div>

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Crossword Grid */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="bg-neutral-900/50 p-6 md:p-8 rounded-3xl border border-white/5 shadow-2xl backdrop-blur-sm w-full overflow-x-auto">
            <div className="flex flex-col gap-3 min-w-fit">
              {CROSSWORD_DATA.map((row) => (
                <motion.div 
                  key={row.id}
                  animate={shakeRow === row.id ? { x: [-10, 10, -10, 10, 0] } : {}}
                  className={`flex items-center gap-3 transition-opacity ${
                    selectedRowId !== null && selectedRowId !== row.id ? 'opacity-40' : 'opacity-100'
                  }`}
                >
                  <div className="w-8 h-8 flex items-center justify-center rounded-full bg-neutral-800 text-xs font-bold text-neutral-400 border border-white/10">
                    {row.id}
                  </div>
                  <div className="flex gap-1">
                    {Array.from({ length: row.answer.length }).map((_, i) => {
                      const isSolved = solvedRows.includes(row.id);
                      const char = isSolved ? row.answer[i] : (inputs[row.id]?.[i] || "");
                      
                      return (
                        <motion.div
                          key={i}
                          whileHover={!isSolved ? { scale: 1.05, backgroundColor: "rgba(255,255,255,0.1)" } : {}}
                          onClick={() => !isSolved && setSelectedRowId(row.id)}
                          className={`
                            w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-lg border-2 text-xl md:text-2xl font-display font-bold cursor-pointer transition-all
                            ${isSolved 
                              ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]' 
                              : selectedRowId === row.id 
                                ? 'bg-white/10 border-white/40 text-white' 
                                : 'bg-neutral-800/50 border-white/5 text-neutral-500'}
                          `}
                        >
                          {char}
                        </motion.div>
                      );
                    })}
                  </div>
                  {solvedRows.includes(row.id) && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                      <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full mt-8 bg-neutral-900 rounded-full h-2 overflow-hidden border border-white/5">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
            />
          </div>
        </div>

        {/* Right: Controls & Questions */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Question Panel */}
          <div className="bg-neutral-900 border border-white/10 rounded-3xl p-6 flex-1 flex flex-col shadow-xl">
            <div className="flex items-center gap-2 mb-4 text-emerald-500">
              <HelpCircle className="w-5 h-5" />
              <h2 className="font-display font-bold text-lg uppercase tracking-tight">Câu hỏi gợi ý</h2>
            </div>

            <AnimatePresence mode="wait">
              {selectedRow ? (
                <motion.div
                  key={selectedRow.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex-1 flex flex-col"
                >
                  <div className="mb-6">
                    <span className="inline-block px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-full text-xs font-bold mb-3">
                      CÂU SỐ {selectedRow.id}
                    </span>
                    <p className="text-xl md:text-2xl font-medium leading-tight text-white">
                      {selectedRow.question}
                    </p>
                    <p className="text-neutral-500 mt-4 flex items-center gap-2 text-sm italic">
                      <Info className="w-4 h-4" /> Gợi ý: {selectedRow.hint}
                    </p>
                  </div>

                  <div className="mt-auto space-y-4">
                    <input
                      autoFocus
                      type="text"
                      placeholder="Nhập câu trả lời..."
                      value={inputs[selectedRow.id] || ""}
                      onChange={(e) => handleInputChange(selectedRow.id, e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && checkRow(selectedRow.id)}
                      className="w-full bg-neutral-800 border border-white/10 rounded-xl px-4 py-4 text-white font-display text-lg focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                    <button
                      onClick={() => checkRow(selectedRow.id)}
                      className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20"
                    >
                      KIỂM TRA <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex-1 flex flex-col items-center justify-center text-center p-8"
                >
                  <div className="w-16 h-16 bg-neutral-800 rounded-full flex items-center justify-center mb-4 text-neutral-500">
                    <Lightbulb className="w-8 h-8" />
                  </div>
                  <h3 className="text-neutral-300 font-bold text-lg mb-2">Sẵn sàng chưa?</h3>
                  <p className="text-neutral-500 text-sm">
                    Hãy chọn một hàng ngang bên trái để bắt đầu giải đố.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Keyword Panel */}
          <div className={`bg-neutral-900 border border-white/10 rounded-3xl p-6 shadow-xl transition-all ${isGameWon ? 'ring-2 ring-emerald-500' : ''}`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-amber-500">
                <Trophy className="w-5 h-5" />
                <h2 className="font-display font-bold text-lg uppercase tracking-tight">Từ khóa chính</h2>
              </div>
              {isGameWon && (
                <span className="text-xs font-bold text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded">HOÀN THÀNH</span>
              )}
            </div>

            <div className="space-y-4">
              <div className="flex gap-1 justify-center mb-4">
                {KEYWORD.split("").map((char, i) => (
                  <div 
                    key={i}
                    className={`w-8 h-10 md:w-10 md:h-12 flex items-center justify-center rounded-lg border-2 font-display font-bold text-xl transition-all
                      ${isGameWon ? 'bg-amber-500/20 border-amber-500 text-amber-400' : 'bg-neutral-800 border-white/5 text-transparent'}
                    `}
                  >
                    {isGameWon ? char : '?'}
                  </div>
                ))}
              </div>

              {!isGameWon && (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Đoán từ khóa..."
                      value={keywordInput}
                      onChange={(e) => setKeywordInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleKeywordSubmit()}
                      className={`flex-1 bg-neutral-800 border rounded-xl px-4 py-3 text-white font-display focus:outline-none transition-all ${
                        keywordStatus === 'wrong' ? 'border-red-500 ring-1 ring-red-500' : 'border-white/10 focus:border-amber-500'
                      }`}
                    />
                    <button
                      onClick={handleKeywordSubmit}
                      className="bg-amber-600 hover:bg-amber-500 text-white font-bold px-6 rounded-xl transition-all"
                    >
                      GIẢI
                    </button>
                  </div>
                  <AnimatePresence>
                    {keywordStatus === 'wrong' && (
                      <motion.p 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="text-red-500 text-xs font-bold text-center"
                      >
                        SAI RỒI! HÃY THỬ LẠI.
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {isGameWon && (
                <button
                  onClick={resetGame}
                  className="w-full bg-neutral-800 hover:bg-neutral-700 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" /> CHƠI LẠI
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="mt-12 text-neutral-600 text-xs uppercase tracking-[0.2em] font-bold"
      >
        © 2024 • Geography Interactive Learning
      </motion.div>

      {/* Victory Overlay */}
      <AnimatePresence>
        {isGameWon && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-neutral-900 border border-emerald-500/30 p-8 md:p-12 rounded-[3rem] max-w-lg w-full text-center shadow-[0_0_50px_rgba(16,185,129,0.2)]"
            >
              <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-500">
                <Trophy className="w-12 h-12" />
              </div>
              <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">XUẤT SẮC!</h2>
              <p className="text-neutral-400 mb-8 text-lg">
                Bạn đã giải mã thành công từ khóa: <br/>
                <span className="text-2xl font-display font-bold text-emerald-400 mt-2 block tracking-widest uppercase">
                  {KEYWORD}
                </span>
              </p>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={resetGame}
                  className="bg-neutral-800 hover:bg-neutral-700 text-white font-bold py-4 rounded-2xl transition-all"
                >
                  CHƠI LẠI
                </button>
                <button
                  onClick={() => setIsGameWon(false)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-emerald-900/40"
                >
                  XEM LẠI
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CrosswordGame;
