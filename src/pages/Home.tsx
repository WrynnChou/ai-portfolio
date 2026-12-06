import { useState } from 'react'
import Hero from '@/sections/Hero'
import Projects from '@/sections/Projects'
import Footer from '@/sections/Footer'
import Gate from '@/sections/Gate'

const GATE_KEY = 'portfolio-gate-v1'

export default function Home() {
  const [unlocked, setUnlocked] = useState(() => localStorage.getItem(GATE_KEY) === '1')

  if (!unlocked) {
    return (
      <Gate
        onUnlock={() => {
          localStorage.setItem(GATE_KEY, '1')
          setUnlocked(true)
        }}
      />
    )
  }

  return (
    <div className="min-h-screen bg-[#0b1020] font-sans text-slate-200 antialiased selection:bg-indigo-500/30">
      {/* 顶部细网格纹理 */}
      <div
        className="pointer-events-none fixed inset-0 opacity-[0.15]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(ellipse 80% 60% at 50% 0%, black, transparent)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 60% at 50% 0%, black, transparent)',
        }}
      />
      <div className="relative">
        <Hero />
        <Projects />
        <Footer />
      </div>
    </div>
  )
}
