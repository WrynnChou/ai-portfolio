import { Link } from 'react-router'

export default function SubHeader({ title }: { title: string }) {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center bg-gradient-to-r from-[#1e3a5f] to-[#3a5a80] shadow">
      <Link
        to="/"
        className="-ml-2 flex h-11 items-center rounded-full px-3 text-sm font-medium text-sky-100/90 transition-colors active:bg-white/10"
      >
        ‹ 首页
      </Link>
      <h1 className="pointer-events-none absolute inset-0 flex items-center justify-center text-base font-bold text-white">
        {title}
      </h1>
    </header>
  )
}
