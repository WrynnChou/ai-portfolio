import { Bot, Heart } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-white/5 px-6 py-12">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 text-center">
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Bot className="h-4 w-4 text-indigo-400" />
          这个页面本身也是与 AI 协作生成的
        </div>
        <p className="flex items-center gap-1.5 text-xs text-slate-600">
          Made with
          <Heart className="h-3.5 w-3.5 text-rose-500" />
          · React + Vite + Tailwind CSS · {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  )
}
