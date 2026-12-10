import { useState } from 'react'
import Navbar from '../components/Navbar'
import ChatBot from '../components/ChatBot'
import Planner from '../components/Planner'
import Reminder from '../components/Reminder'
import Progress from '../components/Progress'
import Community from '../components/Community'
import Pomodoro from '../components/Pomodoro'
import Flashcard from '../components/Flashcard'
import Summary from '../components/Summary'
import ParticleBackground from '../components/ParticleBackground'
import { motion, AnimatePresence } from 'framer-motion'

export default function Dashboard() {
  const [tab, setTab] = useState('chat')

  return (
    <div className="min-h-screen bg-slate-950 text-white relative overflow-hidden selection:bg-indigo-500">
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-600 rounded-full mix-blend-screen filter blur-[150px] opacity-20 pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-600 rounded-full mix-blend-screen filter blur-[150px] opacity-20 pointer-events-none"></div>
      <div className="fixed inset-0 pointer-events-none opacity-30">
        <ParticleBackground />
      </div>

      <Navbar tab={tab} setTab={setTab} />

      <div className="max-w-7xl mx-auto p-4 md:p-6 relative z-10">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
            {tab === 'chat' && <ChatBot />}
            {tab === 'planner' && <Planner />}
            {tab === 'pomodoro' && <Pomodoro />}
            {tab === 'flashcard' && <Flashcard />}
            {tab === 'summary' && <Summary />}
            {tab === 'reminder' && <Reminder />}
            {tab === 'progress' && <Progress />}
            {tab === 'community' && <Community />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}