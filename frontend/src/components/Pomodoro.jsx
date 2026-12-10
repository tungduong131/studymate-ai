import { useState, useEffect } from 'react'
import { Play, Pause, RotateCcw, Coffee, BookOpen } from 'lucide-react'
import { motion } from 'framer-motion'

export default function Pomodoro() {
  const [timeLeft, setTimeLeft] = useState(25 * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [mode, setMode] = useState('work')

  useEffect(() => {
    let interval = null
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1)
      }, 1000)
    } else if (timeLeft === 0) {
      if (mode === 'work') {
        setMode('break')
        setTimeLeft(5 * 60)
      } else {
        setMode('work')
        setTimeLeft(25 * 60)
      }
      setIsRunning(false)
      new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg').play().catch(() => {})
    }
    return () => clearInterval(interval)
  }, [isRunning, timeLeft, mode])

  const toggleTimer = () => setIsRunning(!isRunning)
  const resetTimer = () => {
    setIsRunning(false)
    setTimeLeft(mode === 'work' ? 25 * 60 : 5 * 60)
  }
  const switchMode = (newMode) => {
    setMode(newMode)
    setIsRunning(false)
    setTimeLeft(newMode === 'work' ? 25 * 60 : 5 * 60)
  }
  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  const progress = mode === 'work' 
    ? ((25 * 60 - timeLeft) / (25 * 60)) * 100 
    : ((5 * 60 - timeLeft) / (5 * 60)) * 100

  return (
    <div className="max-w-md mx-auto bg-white/[0.02] backdrop-blur-2xl border border-white/[0.05] rounded-3xl shadow-2xl p-8 text-center relative overflow-hidden">
      <div className={`absolute top-0 left-0 w-full h-1 transition-all duration-1000 ${mode === 'work' ? 'bg-indigo-500' : 'bg-green-500'}`} style={{ width: `${progress}%` }}></div>

      <h2 className="text-2xl font-bold text-white mb-6 flex items-center justify-center gap-2">
        {mode === 'work' ? <BookOpen className="w-6 h-6 text-indigo-400" /> : <Coffee className="w-6 h-6 text-green-400" />}
        {mode === 'work' ? 'Tập trung học tập' : 'Nghỉ ngơi thư giãn'}
      </h2>

      <div className="relative w-64 h-64 mx-auto mb-8">
        <svg className="w-full h-full transform -rotate-90">
          <circle cx="128" cy="128" r="120" stroke="rgba(255,255,255,0.05)" strokeWidth="8" fill="transparent" />
          <motion.circle 
            cx="128" cy="128" r="120" 
            stroke={mode === 'work' ? '#6366f1' : '#22c55e'} 
            strokeWidth="8" fill="transparent"
            strokeDasharray="754"
            strokeDashoffset={754 - (754 * progress) / 100}
            strokeLinecap="round"
            className="transition-all duration-1000"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-6xl font-bold text-white tracking-tighter">{formatTime(timeLeft)}</span>
          <span className="text-sm text-gray-400 mt-2 uppercase tracking-widest font-semibold">
            {mode === 'work' ? 'Học 25 phút' : 'Nghỉ 5 phút'}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-center gap-4 mb-8">
        <button onClick={resetTimer} className="p-3 bg-white/[0.05] hover:bg-white/[0.1] text-gray-300 rounded-xl transition-all">
          <RotateCcw className="w-5 h-5" />
        </button>
        <button 
          onClick={toggleTimer} 
          className={`p-5 rounded-full text-white shadow-lg transition-all ${mode === 'work' ? 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-500/30' : 'bg-green-600 hover:bg-green-500 shadow-green-500/30'}`}
        >
          {isRunning ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
        </button>
        <div className="w-11"></div>
      </div>

      <div className="flex items-center justify-center gap-2 bg-white/[0.03] p-1 rounded-xl border border-white/[0.05]">
        <button onClick={() => switchMode('work')} className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${mode === 'work' ? 'bg-indigo-500 text-white' : 'text-gray-400 hover:text-white'}`}>Học tập</button>
        <button onClick={() => switchMode('break')} className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${mode === 'break' ? 'bg-green-500 text-white' : 'text-gray-400 hover:text-white'}`}>Nghỉ ngơi</button>
      </div>
    </div>
  )
}