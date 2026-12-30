import { useRef, useState } from 'react'
import NewsCardEditor from './components/NewsCardEditor'
import ExportButton from './components/ExportButton'

function App() {
  const cardRef = useRef(null)

  const [cardData, setCardData] = useState({
    category: '财经',
    headline: '美联储预计将降息，美股三大指数创新高',
    subtitle: '投资者押注美联储将在 2 月开始新一轮宽松周期，标普 500 指数首次突破 7000 点',
    summary:
      '周二，标普 500 指数创下历史性的 7000 点大关，收于 7012 点，涨幅达 1.8%。分析师表示，随着通胀数据持续降温，市场普遍预期美联储和欧洲央行将在 2027 年第一季度采取降息行动，推动科技和金融股领涨大盘。',
    author: '李明辉',
    date: '2026年12月30日',
    source: '华尔街日报中文网',
    tags: ['股市', '美联储', '投资'],
    image: '',
  })

  return (
    <div className="min-h-screen bg-gray-200 py-12 px-4">
      <div className="max-w-[1200px] mx-auto">
        {/* 页面标题 */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-serif font-bold text-wsj-black mb-2">
            WSJ 新闻卡片生成器
          </h1>
          <div className="w-24 h-1 bg-wsj-gold mx-auto mb-4"></div>
          <p className="text-wsj-gray font-body">
            生成专业的中文新闻分享卡片（1200 × 630 px）
          </p>
        </div>

        {/* 编辑器（左表单 + 右预览） */}
        <div className="mb-8">
          <NewsCardEditor ref={cardRef} data={cardData} onChange={setCardData} />
        </div>

        {/* 导出按钮 */}
        <ExportButton targetRef={cardRef} />
      </div>
    </div>
  )
}

export default App
