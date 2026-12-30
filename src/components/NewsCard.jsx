import { forwardRef } from 'react'

/**
 * WSJ 经典风格新闻卡片
 * 固定尺寸 1200×630px，适合社交媒体分享（OG 标准）
 *
 * Props:
 *   headline  - 大标题
 *   subtitle  - 副标题
 *   summary   - 正文摘要
 *   author    - 作者
 *   date      - 日期
 *   tags      - 分类标签（字符串数组）
 *   image     - 特色图片 URL（可选）
 *   source    - 来源标识
 */
const NewsCard = forwardRef(
  ({ headline, subtitle, summary, author, date, category, tags = [], image, source = 'WSJ' }, ref) => {
    return (
      <div
        ref={ref}
        className="relative overflow-hidden bg-wsj-bg"
        style={{ width: 1200, height: 630 }}
      >
        {/* ── 顶部金色装饰条 ── */}
        <div className="h-[6px] bg-wsj-gold" />

        {/* ── 主体内容 ── */}
        <div className="flex h-[624px]">
          {/* ── 左侧：文字内容区 ── */}
          <div className="flex flex-col flex-1 min-w-0 px-14 py-10">
            {/* 报头：来源 + 日期 */}
            <div className="flex items-center justify-between mb-4">
              <span className="font-sans text-[13px] leading-[18px] font-bold tracking-[0.2em] uppercase text-wsj-gold">
                {source}
              </span>
              <span className="font-sans text-[12px] leading-[16px] text-wsj-light tracking-wide">
                {date}
              </span>
            </div>

            {/* 金色细线 */}
            <div className="h-px bg-wsj-border mb-5" />

            {/* 分类 */}
            {category && (
              <span className="inline-block font-sans text-[11px] leading-[16px] uppercase tracking-[0.18em] text-wsj-gold font-bold mb-2">
                {category}
              </span>
            )}

            {/* 大标题：显式行高 + 固定最大高度，避免 html2canvas 对 line-clamp 计算失误 */}
            <h1
              className="font-serif text-[32px] font-bold leading-[38px] text-wsj-black mb-3 overflow-hidden"
              style={{ maxHeight: 38 * 3 }}
            >
              {headline}
            </h1>

            {/* 副标题 */}
            {subtitle && (
              <p
                className="font-serif text-[17px] font-light leading-[26px] text-wsj-dark mb-4 italic overflow-hidden"
                style={{ maxHeight: 26 * 2 }}
              >
                {subtitle}
              </p>
            )}

            {/* 摘要 */}
            {summary && (
              <p
                className="font-body text-[15px] leading-[26px] text-wsj-gray overflow-hidden"
                style={{ maxHeight: 26 * 4 }}
              >
                {summary}
              </p>
            )}

            {/* 弹性空间：把作者和标签推到底部 */}
            <div className="flex-1" />

            {/* 金色细线 */}
            <div className="h-px bg-wsj-border mb-4" />

            {/* 底部：作者 + 标签 */}
            <div className="flex items-end justify-between gap-4">
              {/* 作者 */}
              <div className="min-w-0">
                <span className="font-sans text-[11px] leading-[16px] tracking-[0.15em] text-wsj-light block mb-0.5">
                  作者
                </span>
                <span className="font-sans text-[14px] leading-[20px] font-semibold text-wsj-dark block">
                  {author || '驻外记者'}
                </span>
              </div>

              {/* 分类标签 */}
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2 justify-end">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-sans text-[11px] leading-[18px] uppercase tracking-[0.1em] px-3 py-1 border border-wsj-gold text-wsj-gold font-semibold inline-flex items-center"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── 右侧：特色图片（可选） ── */}
          {image && (
            <div className="relative w-[420px] flex-shrink-0">
              <img
                src={image}
                alt={headline}
                className="absolute inset-0 w-full h-full object-cover"
              />
              {/* 图片上的渐变遮罩：用 rgba 而非 Tailwind v4 的 oklab/color-mix，避免 html2canvas 解析失败 */}
              <div
                className="absolute inset-0"
                style={{ background: 'linear-gradient(to right, rgba(255,255,255,0.4), rgba(255,255,255,0))' }}
              />
            </div>
          )}
        </div>

        {/* ── 底部金色装饰条 ── */}
        <div className="h-[6px] bg-wsj-gold" />
      </div>
    )
  }
)

NewsCard.displayName = 'NewsCard'

export default NewsCard
