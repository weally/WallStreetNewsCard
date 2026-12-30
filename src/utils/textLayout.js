/**
 * 按真实字体宽度把文本折行，并限制最大行数（超出部分以省略号结尾）。
 *
 * 为什么要自己折行，而不是用 CSS 的 overflow: hidden / max-height / line-clamp？
 * html2canvas 1.4.1 通过英文样本 "Hidden Text" 估算字体 baseline，
 * 中文字符在该 baseline 下实际绘制位置偏低；一旦文字容器带 overflow: hidden，
 * 且 line-height 较紧凑，中文字符的下半部分就会被容器的 clip 区域裁掉。
 * 由 JS 先把文本拆成不超过 maxLines 行、渲染时不再裁切容器，
 * 既能保证超长文本不溢出卡片，也能让预览与导出图片完全一致。
 */

const FONT_STACKS = {
  serif: '"Playfair Display", "Merriweather", "Noto Serif CJK SC", "Songti SC", SimSun, Georgia, serif',
  body: '"Merriweather", "Noto Serif CJK SC", "Songti SC", "SimSun", Georgia, serif',
}

// 中文排版避头尾：这些标点不能出现在行首 / 行尾
const NO_LINE_START = new Set('，。、；：！？）】》」』”’…%,.!?;:)]}')
const NO_LINE_END = new Set('（【《「『“‘([{')

let measureCtx = null

function getMeasureContext() {
  if (!measureCtx) {
    measureCtx = document.createElement('canvas').getContext('2d')
  }
  return measureCtx
}

/**
 * @param {string} text 原始文本
 * @param {object} options
 * @param {string} options.font CSS font 简写（字号、字重、字体栈）
 * @param {number} options.maxWidth 可用宽度（px）
 * @param {number} options.maxLines 最大行数
 * @returns {string[]} 折行后的行数组
 */
export const wrapTextToLines = (text, { font, maxWidth, maxLines }) => {
  if (!text || maxLines < 1 || maxWidth <= 0) return []

  const ctx = getMeasureContext()
  ctx.font = font
  const chars = Array.from(String(text))
  const lines = []
  let line = ''
  let index = 0

  while (index < chars.length) {
    const ch = chars[index]
    if (ch === '\n') {
      lines.push(line)
      line = ''
      index += 1
      if (lines.length >= maxLines) break
      continue
    }

    const candidate = line + ch
    if (line && ctx.measureText(candidate).width > maxWidth) {
      const charsOfLine = Array.from(line)
      const lastChar = charsOfLine[charsOfLine.length - 1]
      // 避免标点出现在行首或左括号出现在行尾：把本行最后一字带到下一行
      if (charsOfLine.length > 1 && (NO_LINE_START.has(ch) || NO_LINE_END.has(lastChar))) {
        lines.push(charsOfLine.slice(0, -1).join(''))
        line = lastChar + ch
        index += 1 // ch 已放入下一行，需消费掉
      } else {
        lines.push(line)
        line = ''
      }
      if (lines.length >= maxLines) break
      continue
    }

    line = candidate
    index += 1
  }

  const hasOverflow = index < chars.length
  if (line && lines.length < maxLines) {
    lines.push(line)
  }

  // 文本超出行数限制：在最后一行末尾留出省略号的位置
  if (hasOverflow && lines.length > 0) {
    let last = Array.from(lines[lines.length - 1])
    while (last.length > 0 && ctx.measureText(last.join('') + '…').width > maxWidth) {
      last.pop()
    }
    lines[lines.length - 1] = last.join('').trimEnd() + '…'
  }

  return lines
}

export const CARD_FONTS = {
  headline: `bold 32px ${FONT_STACKS.serif}`,
  subtitle: `italic 300 17px ${FONT_STACKS.serif}`,
  summary: `400 15px ${FONT_STACKS.body}`,
}
