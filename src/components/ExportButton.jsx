import { useState, useCallback, useRef } from 'react'
import { exportAsImage, downloadImage } from '../utils/exportImage'

/**
 * 导出按钮组件 — 将 NewsCard 导出为 PNG 并自动下载
 *
 * 三种状态：默认 → 导出中（loading） → 完成（success）→ 自动回落
 * 错误时短暂提示，3 秒后自动消失
 */
const ExportButton = ({ targetRef, filename = 'news-card.png' }) => {
  const [status, setStatus] = useState('idle') // idle | exporting | success | error
  const [errorMsg, setErrorMsg] = useState('')
  const timerRef = useRef(null)

  const resetAfter = (ms) => {
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setStatus('idle'), ms)
  }

  const handleExport = useCallback(async () => {
    if (status === 'exporting') return

    if (!targetRef?.current) {
      setStatus('error')
      setErrorMsg('未找到要导出的卡片元素')
      resetAfter(3000)
      return
    }

    try {
      setStatus('exporting')

      const dataUrl = await exportAsImage(targetRef.current, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
        logging: false,
      })

      downloadImage(dataUrl, filename)

      setStatus('success')
      resetAfter(2000)
    } catch (err) {
      console.error('导出失败:', err)
      setStatus('error')
      setErrorMsg(err.message || '导出过程中出现未知错误')
      resetAfter(3000)
    }
  }, [status, targetRef, filename])

  const isDisabled = status === 'exporting'

  return (
    <div className="flex flex-col items-center gap-3">
      {/* ── 主按钮 ── */}
      <button
        onClick={handleExport}
        disabled={isDisabled}
        className={`
          relative group
          inline-flex items-center gap-3
          px-10 py-4
          font-sans text-[15px] font-semibold tracking-wide
          rounded-sm
          transition-all duration-300
          disabled:cursor-not-allowed
          ${
            status === 'success'
              ? 'bg-green-600 text-white shadow-lg shadow-green-600/20'
              : status === 'error'
                ? 'bg-wsj-red text-white shadow-lg shadow-wsj-red/20'
                : 'bg-wsj-gold hover:bg-wsj-gold-dark text-white shadow-card hover:shadow-card-hover active:scale-[0.98]'
          }
        `}
      >
        {/* 图标 */}
        <span className="flex-shrink-0 w-5 h-5">
          {status === 'exporting' ? (
            /* 旋转加载动画 */
            <svg
              className="animate-spin w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
          ) : status === 'success' ? (
            /* 对勾 */
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          ) : status === 'error' ? (
            /* 叉号 */
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            /* 默认：下载箭头 */
            <svg className="w-5 h-5 transition-transform group-hover:translate-y-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
          )}
        </span>

        {/* 文字 */}
        <span>
          {status === 'exporting'
            ? '正在生成图片...'
            : status === 'success'
              ? '导出成功！'
              : status === 'error'
                ? '导出失败'
                : '导出为 PNG'}
        </span>
      </button>

      {/* ── 错误详情 ── */}
      {status === 'error' && errorMsg && (
        <p className="text-xs text-wsj-red font-sans animate-fade-in">
          {errorMsg}
        </p>
      )}

      {/* ── 提示文字 ── */}
      {status === 'idle' && (
        <p className="text-[11px] text-wsj-light font-sans">
          2× 高清渲染 · 2400×1260 px
        </p>
      )}
    </div>
  )
}

export default ExportButton
