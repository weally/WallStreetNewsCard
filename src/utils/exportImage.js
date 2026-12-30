import html2canvas from 'html2canvas'

/**
 * 将 DOM 元素导出为 PNG 图片
 * @param {HTMLElement} element - 要导出的 DOM 元素
 * @param {object} options - 配置选项
 * @returns {Promise<string>} - 返回 base64 图片数据
 */
export const exportAsImage = async (element, options = {}) => {
  const {
    scale = 2,
    backgroundColor = '#ffffff',
    useCORS = true,
    allowTaint = false,
    ...restOptions
  } = options

  // 等待字体加载完成，否则 html2canvas 会用错误的字体度量绘制文字
  if (document.fonts?.ready) {
    await document.fonts.ready
  }

  const canvas = await html2canvas(element, {
    scale,
    backgroundColor,
    useCORS,
    allowTaint,
    width: element.offsetWidth,
    height: element.offsetHeight,
    windowWidth: element.offsetWidth,
    windowHeight: element.offsetHeight,
    ...restOptions,
  })

  return canvas.toDataURL('image/png')
}

/**
 * 触发图片下载
 * @param {string} dataUrl - base64 图片数据
 * @param {string} filename - 文件名
 */
export const downloadImage = (dataUrl, filename = 'news-card.png') => {
  const link = document.createElement('a')
  link.download = filename
  link.href = dataUrl
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
