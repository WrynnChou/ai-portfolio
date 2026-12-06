import { Sparkles, ArrowDown } from 'lucide-react'
import { projects } from '@/data/projects'

export default function Hero() {
  return (
    <section className="relative flex min-h-[92vh] flex-col items-center justify-center overflow-hidden px-6 text-center">
      {/* 背景光晕 */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[-20%] h-[60vh] w-[80vw] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-[120px]" />
        <div className="absolute bottom-[-30%] left-[10%] h-[50vh] w-[40vw] rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[5%] h-[40vh] w-[35vw] rounded-full bg-fuchsia-600/10 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-3xl">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm text-slate-300 backdrop-blur">
          <Sparkles className="h-4 w-4 text-amber-300" />
          与 AI 一起创造的小天地
        </div>

        <h1 className="bg-gradient-to-br from-white via-slate-200 to-slate-500 bg-clip-text text-5xl font-bold leading-tight tracking-tight text-transparent sm:text-7xl">
          我的 AI 项目集
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
          这里收集我用 AI 辅助完成的项目——从想法到上线，
          每一个都是「想到就做出来」的实践记录。
        </p>

        <div className="mt-10 flex items-center justify-center gap-8 text-sm text-slate-500">
          <div className="flex flex-col items-center">
            <span className="text-2xl font-semibold text-white">
              {projects.filter((project) => project.status === '在线').length}
            </span>
            <span>已上线项目</span>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div className="flex flex-col items-center">
            <span className="text-2xl font-semibold text-white">∞</span>
            <span>脑中的想法</span>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div className="flex flex-col items-center">
            <span className="text-2xl font-semibold text-white">2026</span>
            <span>持续更新</span>
          </div>
        </div>
      </div>

      <a
        href="#projects"
        className="absolute bottom-10 z-10 flex flex-col items-center gap-2 text-xs text-slate-500 transition-colors hover:text-slate-300"
      >
        往下看项目
        <ArrowDown className="h-4 w-4 animate-bounce" />
      </a>
    </section>
  )
}
