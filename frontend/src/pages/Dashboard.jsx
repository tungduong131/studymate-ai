import { useState } from 'react'
import Navbar from '../components/Navbar'
import ChatBot from '../components/ChatBot'
import Planner from '../components/Planner'
import Reminder from '../components/Reminder'
import Progress from '../components/Progress'
import Community from '../components/Community'

export default function Dashboard() {
  const [tab, setTab] = useState('chat')
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar tab={tab} setTab={setTab} />
      <div className="max-w-6xl mx-auto p-4">
        {tab === 'chat' && <ChatBot />}
        {tab === 'planner' && <Planner />}
        {tab === 'reminder' && <Reminder />}
        {tab === 'progress' && <Progress />}
        {tab === 'community' && <Community />}
      </div>
    </div>
  )
}