import { ExternalLink, Check, Plus, FolderGit2, Download } from 'lucide-react'
import { projects, type Project } from '@/data/projects'

function statusStyle(status: Project['status']) {
  switch (status) {
    case '在线':
      return 'bg-emerald-400/10 text-emerald-300 border-emerald-400/20'
    case '进行中':
      return 'bg-amber-400/10 text-amber-300 border-amber-400/20'
    default:
      return 'bg-slate-400/10 text-slate-300 border-slate-400/20'
  }
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur transition-all duration-300 hover:border-white/20 hover:bg-white/[0.05]">
      {/* 封面 */}
      <div className="relative aspect-[16/9] overflow-hidden">
        <img
          src={project.cover}
          alt={project.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1020] via-transparent to-transparent" />
        <span
          className={`absolute right-4 top-4 rounded-full border px-3 py-1 text-xs ${statusStyle(project.status)}`}
        >
          {project.status}
        </span>
      </div>

      {/* 内容 */}
      <div className="p-6 sm:p-8">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 className="text-2xl font-bold text-white">{project.title}</h3>
          <span className="text-sm text-slate-400">{project.subtitle}</span>
          <span className="ml-auto font-mono text-xs text-slate-500">{project.date}</span>
        </div>

        <p className="mt-3 leading-relaxed text-slate-400">{project.description}</p>

        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {project.features.map((f) => (
            <li key={f} className="flex items-start gap-2 text-sm text-slate-300">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
              {f}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap gap-2">
          {project.tags.map((t) => (
            <span
              key={t}
              className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-xs text-slate-300"
            >
              {t}
            </span>
          ))}
        </div>

        {project.previews && (
          <ul aria-label="项目界面预览" className="mt-7 grid max-w-2xl grid-cols-3 gap-2 sm:gap-4">
            {project.previews.map(({ image, label, href }) => (
              <li key={image} className="min-w-0">
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="block overflow-hidden rounded-xl border border-white/15 bg-white/5 hover:border-cyan-400/60"
                >
                  <img src={image} alt="" loading="lazy" width={585} height={960} className="aspect-[4/5] w-full object-cover object-top" />
                  <span className="block px-1 py-2 text-center text-xs font-medium text-slate-200 sm:text-sm">{label}</span>
                </a>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-7 flex flex-wrap items-center gap-3">
          {project.installUrl && (
            <div className="mr-auto">
              <a
                href={project.installUrl}
                download
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition-transform hover:scale-[1.03] active:scale-100"
              >
                <Download className="h-4 w-4" />
                一键安装
              </a>
              <p className="mt-2 text-xs text-slate-400">Windows · 无需 Python · 下载后运行安装包</p>
            </div>
          )}
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition-transform hover:scale-[1.03] active:scale-100"
            >
              <ExternalLink className="h-4 w-4" />
              在线体验
            </a>
          )}
          <a
            href={`https://github.com/WrynnChou/ai-portfolio/tree/main/${project.githubPath}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-5 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10"
          >
            <FolderGit2 className="h-4 w-4" />
            项目文档与文件
          </a>
        </div>
      </div>
    </article>
  )
}

function PlaceholderCard() {
  return (
    <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 p-8 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/5">
        <Plus className="h-6 w-6 text-slate-400" />
      </div>
      <p className="mt-4 font-medium text-slate-300">下一个项目孵化中…</p>
      <p className="mt-1 text-sm text-slate-500">
        有新想法时告诉 AI，做好后就会把卡片加到这里
      </p>
    </div>
  )
}

export default function Projects() {
  return (
    <section id="projects" className="relative mx-auto max-w-5xl px-6 py-24">
      <div className="mb-12 flex items-center gap-3">
        <FolderGit2 className="h-6 w-6 text-cyan-400" />
        <h2 className="text-3xl font-bold text-white">项目</h2>
        <div className="ml-2 h-px flex-1 bg-gradient-to-r from-white/20 to-transparent" />
      </div>

      <div className="grid gap-8">
        {projects.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
        <PlaceholderCard />
      </div>
    </section>
  )
}
