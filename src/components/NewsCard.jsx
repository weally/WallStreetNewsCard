import { forwardRef, useEffect, useMemo, useState } from 'react'
import { CARD_FONTS, wrapTextToLines } from '../utils/textLayout'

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
    // Web 字体加载完成后重新按真实字体宽度折行，避免测量偏差
    const [fontsVersion, setFontsVersion] = useState(0)
    useEffect(() => {
      let cancelled = false
      document.fonts?.ready.then(() => {
        if (!cancelled) setFontsVersion((v) => v + 1)
      })
      return () => {
        cancelled = true
      }
    }, [])

    // 左侧文字区宽度 = 卡片宽度 - 左右内边距(56×2) - 右侧图片宽度(若有) - 安全余量
    const textWidth = 1200 - 112 - (image ? 420 : 0) - 8
    const lines = useMemo(
      () => ({
        headline: wrapTextToLines(headline, {
          font: CARD_FONTS.headline,
          maxWidth: textWidth,
          maxLines: 3,
        }),
        subtitle: wrapTextToLines(subtitle, {
          font: CARD_FONTS.subtitle,
          maxWidth: textWidth,
          maxLines: 2,
        }),
        summary: wrapTextToLines(summary, {
          font: CARD_FONTS.summary,
          maxWidth: textWidth,
          maxLines: 4,
        }),
      }),
      [headline, subtitle, summary, textWidth, fontsVersion]
    )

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

            {/* 大标题：由 JS 按宽度折行并限制行数，容器不使用 overflow:hidden，
                避免 html2canvas 的中文 baseline 偏差导致字形下半部被裁切 */}
            <h1 className="font-serif text-[32px] font-bold text-wsj-black mb-3">
              {lines.headline.map((line, i) => (
                <span key={i} className="block leading-[38px]">
                  {line}
                </span>
              ))}
            </h1>

            {/* 副标题 */}
            {lines.subtitle.length > 0 && (
              <p className="font-serif text-[17px] font-light text-wsj-dark mb-4 italic">
                {lines.subtitle.map((line, i) => (
                  <span key={i} className="block leading-[26px]">
                    {line}
                  </span>
                ))}
              </p>
            )}

            {/* 摘要 */}
            {lines.summary.length > 0 && (
              <p className="font-body text-[15px] text-wsj-gray">
                {lines.summary.map((line, i) => (
                  <span key={i} className="block leading-[26px]">
                    {line}
                  </span>
                ))}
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
