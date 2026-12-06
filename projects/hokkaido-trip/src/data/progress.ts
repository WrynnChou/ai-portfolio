// 任务进度看板数据 —— 由我（Kimi）维护并发布，两人打开同一链接看到的永远一致
// 状态: done 已完成 / doing 进行中 / todo 待办

export type ProgressStatus = 'done' | 'doing' | 'todo'

export interface ProgressItem {
  name: string
  detail?: string
  status: ProgressStatus
}

export interface ProgressSection {
  emoji: string
  title: string
  subtitle: string
  items: ProgressItem[]
}

export const progressSections: ProgressSection[] = [
  {
    emoji: '🧭',
    title: '行程策划',
    subtitle: '这部分我来做，做完自动更新上线',
    items: [
      { name: '五天行程框架', detail: '12/31–1/4 · 札幌 3 晚 + 登别 1 晚', status: 'done' },
      { name: '每日安排时间轴', detail: '横滑切日 + 当日天气预报', status: 'done' },
      { name: '景点详情卡片', detail: '22 张可展开卡片，含景色介绍与示意图', status: 'done' },
      { name: '攻略卡片页', detail: '花火 / 美食 / 伴手礼 / 机位 / 小红书同款', status: 'done' },
      { name: '非跨年花火调查', detail: '锁定北汤泽长连放花火（1/1–1/3 每晚都有）', status: 'done' },
      { name: '网站上线', detail: '手机浏览器打开即用，无需安装', status: 'done' },
      { name: '一键导航', detail: '每个景点/餐厅带 Google Maps 导航按钮', status: 'done' },
      { name: '问路卡 · 应急电话', detail: '打车给司机看 + 使领馆/报警/急救电话', status: 'done' },
      { name: '汇率速算', detail: '预算页内日元 → 人民币换算器', status: 'done' },
      { name: 'PWA 离线版', detail: '可添加到主屏幕，没信号也能看行程', status: 'done' },
      { name: '拍摄灵感页', detail: 'Vlog 模板 + 合照方法 + 每日必拍清单', status: 'done' },
      { name: '攻略持续收集', detail: '甩小红书/攻略链接给我，总结成卡片并发布', status: 'doing' },
      { name: '花火场次官宣复核', detail: '12 月中旬确认北汤泽 / HANAZONO 2026-27 场次', status: 'todo' },
      { name: '出发前天气精查', detail: '出发前 7 天按小时级预报微调行程', status: 'todo' },
    ],
  },
  {
    emoji: '📋',
    title: '预订办理',
    subtitle: '办完了告诉我一声，我更新后两人同步可见',
    items: [
      { name: '日本签证', detail: '两人旅游签证 · 建议 12 月上旬前', status: 'todo' },
      { name: '往返机票', detail: '12/31 去 · 1/4 回 · 越早订越便宜', status: 'todo' },
      { name: '札幌酒店', detail: '12/31–1/3 · 3 晚 · 跨年夜紧张', status: 'todo' },
      { name: '登别温泉旅馆', detail: '1/3 · 一泊二食 · 按人头计费', status: 'todo' },
      { name: '旅行保险', detail: '双人境外险 · 出发前任意时间', status: 'todo' },
      { name: 'JR 特急划位', detail: '札幌 ⇄ 登别 · 乘车日前 1 个月起售', status: 'todo' },
    ],
  },
]

export const progressUpdatedAt = '2026-11-22'
