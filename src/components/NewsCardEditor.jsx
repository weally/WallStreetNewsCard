import { forwardRef, useState, useRef, useCallback } from 'react'
import NewsCard from './NewsCard'

/* ═══════════════════════════════════════════════════════════
 * TEMPLATES — 5 个预设新闻模板
 * ═══════════════════════════════════════════════════════════ */
const TEMPLATES = [
  {
    id: 'markets',
    label: '📈 财经市场',
    category: '财经',
    source: '华尔街日报中文网',
    date: new Date().toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    headline: '美联储预计将降息，美股三大指数创新高',
    subtitle: '投资者押注美联储将在 2 月开始新一轮宽松周期，标普 500 指数首次突破 7000 点',
    summary:
      '周二，标普 500 指数创下历史性的 7000 点大关，收于 7012 点，涨幅达 1.8%。分析师表示，随着通胀数据持续降温，市场普遍预期美联储和欧洲央行将在 2027 年第一季度采取降息行动，推动科技和金融股领涨大盘。',
    author: '李明辉',
    tags: ['股市', '美联储', '投资'],
    image: '',
  },
  {
    id: 'tech',
    label: '💻 科技前沿',
    category: '科技',
    source: '华尔街日报中文网',
    date: new Date().toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    headline: '人工智能芯片供应紧张，全球大厂争抢产能',
    subtitle: '云计算巨头竞相扩建 AI 基础设施，先进芯片制造商订单排至 2028 年',
    summary:
      '人工智能基础设施建设热潮正严重冲击全球半导体供应链，先进芯片制造商报告称订单积压已延伸至 2028 年。微软 Azure、亚马逊 AWS 和谷歌云等主要云计算提供商竞相争夺有限的下一代 GPU 服务器资源，业界预计供需失衡局面短期内难以缓解。',
    author: '张思远',
    tags: ['人工智能', '半导体', '云计算'],
    image: '',
  },
  {
    id: 'politics',
    label: '🏛️ 政治政策',
    category: '政制',
    source: '华尔街日报中文网',
    date: new Date().toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    headline: '国会两党就移民改革框架达成历史性共识',
    subtitle: '跨党派议员提出法案，拟全面修订边境安全条款和合法移民通道制度',
    summary:
      '一个跨党派参议员联盟提出了全面的移民改革立法，旨在同时解决边境安全和未来合法移民体系问题。该法案包括为边境地区拨款 250 亿美元、扩展客工计划，同时收紧庇护筛查要求。此举被视为美国移民制度改革三十年来最重要的进展。',
    author: '王雅琪',
    tags: ['移民', '国会', '政策'],
    image: '',
  },
  {
    id: 'world',
    label: '🌍 国际事务',
    category: '国际',
    source: '华尔街日报中文网',
    date: new Date().toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    headline: '欧洲加速国防投入，安全格局面临深刻变革',
    subtitle: '北约盟友推动明确目标，国防预算在冷战后达到新高峰',
    summary:
      '面对不断变化的安全挑战，欧洲各国正在大幅扩大军事开支，多个国家首次超过北约 GDP 2% 的国防目标。德国宣布为军队额外投资 1000 亿欧元，波兰则计划成为中东欧最大的国防支出国。分析人士认为，这标志着二战后欧洲安全范式的根本转变。',
    author: '陈文韬',
    tags: ['北约', '国防', '欧洲'],
    image: '',
  },
  {
    id: 'economy',
    label: '📊 宏观经济',
    category: '经济',
    source: '华尔街日报中文网',
    date: new Date().toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    headline: '美国经济展现韧性，就业市场表现超预期',
    subtitle: '12 月非农报告显示招聘力度强于市场预期，衰退论调再次被证伪',
    summary:
      '根据劳工统计局的数据，美国劳动力市场在 12 月展现出意外强劲的增长，新增就业岗位 22.5 万个，远超市场分析预期的 16 万。平均小时工资环比增长 0.4%，失业率保持在 3.9% 的低位。越来越多的经济学家开始上调第四季度经济增长预测。',
    author: '刘伟明',
    tags: ['就业报告', 'GDP', '劳动力市场'],
    image: '',
  },
]

/**
 * 编辑器组件 — 左侧表单 + 右侧实时预览
 * 使用 forwardRef 将 NewsCard 的 ref 向上透传给 App（用于导出）
 */
const NewsCardEditor = forwardRef(({ data, onChange }, cardRef) => {
  const fileInputRef = useRef(null)
  const [isDragOver, setIsDragOver] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState(null)

  /* ── 通用字段变更 ── */
  const set = (field) => (e) =>
    onChange({ ...data, [field]: e.target.value })

  /* ── 选择模板：自动填充表单 ── */
  const applyTemplate = useCallback(
    (template) => {
      // 如果已选相同模板则取消选择
      if (selectedTemplate?.id === template.id) {
        setSelectedTemplate(null)
        return
      }
      setSelectedTemplate(template)
      onChange({ ...data, ...template, imageName: '' })
    },
    [data, onChange, selectedTemplate]
  )

  /* ── 标签：逗号分隔 ── */
  const setTags = (e) => {
    onChange({
      ...data,
      tags: e.target.value
        .split(/[,，]/)
        .map((t) => t.trim())
        .filter(Boolean),
    })
  }

  /* ── 图片上传 ── */
  const processFile = useCallback(
    (file) => {
      if (!file || !file.type.startsWith('image/')) return
      const url = URL.createObjectURL(file)
      onChange({ ...data, image: url, imageName: file.name })
    },
    [data, onChange]
  )

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault()
      setIsDragOver(false)
      processFile(e.dataTransfer.files[0])
    },
    [processFile]
  )

  const removeImage = (e) => {
    e.stopPropagation()
    if (data.image?.startsWith('blob:')) URL.revokeObjectURL(data.image)
    onChange({ ...data, image: '', imageName: '' })
  }

  /* ── 输入框样式 ── */
  const inputCls =
    'w-full px-3 py-2.5 border border-wsj-border rounded font-sans text-sm bg-white focus:outline-none focus:ring-1 focus:ring-wsj-gold focus:border-wsj-gold transition-colors placeholder:text-wsj-light/60'
  const labelCls = 'block text-xs font-sans font-semibold text-wsj-dark mb-1.5 uppercase tracking-wider'

  return (
    <div className="w-full">
      {/* ═══════════ 模板选择器 ═══════════ */}
      <div className="mb-6">
        <p className="text-xs font-sans font-semibold text-wsj-dark mb-2 uppercase tracking-wider">
          快速选择模板
        </p>
        <div className="flex flex-wrap gap-2">
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              onClick={() => applyTemplate(t)}
              className={`
                px-4 py-2 rounded-sm font-sans text-sm transition-all duration-200
                ${
                  selectedTemplate?.id === t.id
                    ? 'bg-wsj-gold text-white shadow-sm ring-1 ring-wsj-gold'
                    : 'bg-white border border-wsj-border text-wsj-dark hover:border-wsj-gold hover:bg-wsj-gold/5 active:scale-[0.97]'
                }
              `}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col xl:flex-row gap-6">
        {/* ═══════════ 左栏：表单 ═══════════ */}
        <div className="xl:w-[400px] flex-shrink-0">
          <div className="bg-white rounded-lg shadow-card overflow-hidden">
            {/* 表单标题栏 */}
            <div className="px-6 py-4 border-b border-wsj-border">
              <div className="flex items-center gap-3">
                <div className="w-1 h-6 bg-wsj-gold rounded-full"></div>
                <h3 className="font-serif text-lg font-bold text-wsj-black">
                  编辑内容
                </h3>
              </div>
            </div>

            <div className="p-6 space-y-5">
              {/* ── 分类 & 来源 & 日期（同一行） ── */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className={labelCls}>分类</label>
                  <input
                    type="text"
                    value={data.category || ''}
                    onChange={set('category')}
                    className={inputCls}
                    placeholder="财经"
                  />
                </div>
                <div>
                  <label className={labelCls}>来源</label>
                  <input
                    type="text"
                    value={data.source || ''}
                    onChange={set('source')}
                    className={inputCls}
                    placeholder="华尔街日报中文网"
                  />
                </div>
                <div>
                  <label className={labelCls}>日期</label>
                  <input
                    type="text"
                    value={data.date || ''}
                    onChange={set('date')}
                    className={inputCls}
                    placeholder="2026年12月30日"
                  />
                </div>
              </div>

              {/* ── 大标题 ── */}
              <div>
                <label className={labelCls}>标题</label>
                <input
                  type="text"
                  value={data.headline || ''}
                  onChange={set('headline')}
                  className={inputCls + ' text-base font-serif font-semibold'}
                  placeholder="新闻大标题"
                />
              </div>

              {/* ── 副标题 ── */}
              <div>
                <label className={labelCls}>副标题</label>
                <input
                  type="text"
                  value={data.subtitle || ''}
                  onChange={set('subtitle')}
                  className={inputCls + ' italic'}
                  placeholder="补充说明（可选）"
                />
              </div>

              {/* ── 摘要 ── */}
              <div>
                <label className={labelCls}>摘要</label>
                <textarea
                  value={data.summary || ''}
                  onChange={set('summary')}
                  rows={4}
                  className={inputCls + ' resize-none leading-relaxed'}
                  placeholder="新闻正文摘要..."
                />
                <p className="text-[11px] text-wsj-light font-sans mt-1 text-right">
                  {(data.summary || '').length} 字
                </p>
              </div>

              {/* ── 作者 & 标签 ── */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>作者</label>
                  <input
                    type="text"
                    value={data.author || ''}
                    onChange={set('author')}
                    className={inputCls}
                    placeholder="例如：张三"
                  />
                </div>
                <div>
                  <label className={labelCls}>标签</label>
                  <input
                    type="text"
                    value={(data.tags || []).join(', ')}
                    onChange={setTags}
                    className={inputCls}
                    placeholder="用逗号分隔"
                  />
                </div>
              </div>

              {/* ── 图片上传 ── */}
              <div>
                <label className={labelCls}>特色图片</label>

                {data.image ? (
                  /* 已上传：缩略图预览 */
                  <div className="relative group rounded overflow-hidden border border-wsj-border">
                    <img
                      src={data.image}
                      alt=""
                      className="w-full h-32 object-cover"
                    />
                    {/* 悬浮遮罩 */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                      <button
                        onClick={removeImage}
                        className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 text-wsj-dark text-xs font-sans font-semibold px-3 py-1.5 rounded hover:bg-white"
                      >
                        移除图片
                      </button>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent px-2 py-1">
                      <span className="text-white text-[11px] font-sans truncate block">
                        {data.imageName || '已上传图片'}
                      </span>
                    </div>
                  </div>
                ) : (
                  /* 空态：拖拽/点击区域 */
                  <div
                    onDragOver={(e) => {
                      e.preventDefault()
                      setIsDragOver(true)
                    }}
                    onDragLeave={() => setIsDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`
                      border-2 border-dashed rounded p-6 text-center cursor-pointer
                      transition-all duration-200
                      ${
                        isDragOver
                          ? 'border-wsj-gold bg-wsj-gold/5'
                          : 'border-wsj-border hover:border-wsj-gold/60 hover:bg-gray-50'
                      }
                    `}
                  >
                    {/* 上传图标 */}
                    <svg
                      className={`w-8 h-8 mx-auto mb-2 transition-colors ${
                        isDragOver ? 'text-wsj-gold' : 'text-wsj-light'
                      }`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.5}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                      />
                    </svg>
                    <p className="text-sm font-sans text-wsj-dark font-medium">
                      {isDragOver ? '松开即可上传' : '拖拽图片到此处'}
                    </p>
                    <p className="text-xs font-sans text-wsj-light mt-1">
                      或 <span className="text-wsj-gold underline">点击选择文件</span>
                    </p>
                    <p className="text-[11px] font-sans text-wsj-light/60 mt-1">
                      PNG / JPG / WebP
                    </p>
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => processFile(e.target.files[0])}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ═══════════ 右栏：实时预览 ═══════════ */}
        <div className="flex-1 min-w-0">
          <div className="bg-white rounded-lg shadow-card overflow-hidden">
            {/* 预览标题栏 */}
            <div className="px-6 py-4 border-b border-wsj-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-1 h-6 bg-wsj-gold rounded-full"></div>
                <h3 className="font-serif text-lg font-bold text-wsj-black">
                  实时预览
                </h3>
              </div>
              <span className="text-[11px] font-sans text-wsj-light">
                缩放 50% · 原图 1200×630 px（导出 2× 高清）
              </span>
            </div>

            {/* 缩放预览容器 */}
            <div className="p-6 bg-gray-100 flex justify-center">
              <div
                style={{
                  width: 600,
                  height: 315,
                  overflow: 'hidden',
                  position: 'relative',
                  boxShadow: '0 2px 12px rgba(0,0,0,0.1)',
                }}
              >
                <div
                  style={{
                    transform: 'scale(0.5)',
                    transformOrigin: 'top left',
                    width: 1200,
                    height: 630,
                  }}
                >
                  <NewsCard {...data} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════ 仅用于导出的 1:1 原尺寸卡片 ═══════════
          必须放在 transform: scale() 容器之外，否则 html2canvas
          会拿到缩放后的 boundingRect，导致文字重叠、标签错位 */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-10000px',
          top: 0,
          width: 1200,
          height: 630,
          pointerEvents: 'none',
        }}
      >
        <NewsCard ref={cardRef} {...data} />
      </div>
    </div>
  )
})

NewsCardEditor.displayName = 'NewsCardEditor'

export default NewsCardEditor
