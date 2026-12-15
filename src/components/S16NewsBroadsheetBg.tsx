import React from 'react';
import { COLORS, FONTS } from './EditorialPrimitives';

const SONG = '"Songti SC", "Noto Serif CJK SC", "STSong", serif';
const RULE = `1px solid ${COLORS.ink}`;

// 标题沿用项目简报，正文据永达公开原文、访谈及案例整理。
// https://www.sohu.com/a/975615537_665383
// https://cxcyjy.cuc.edu.cn/2022/0102/c7981a190530/page.htm
// https://www.admen.cn/caseContent/7893
// https://sz.ifeng.com/c/8r1o3F4WyRt
// https://www.5iidea.com/contents/48053
// https://www.chinaciaf.org.cn/news/news-detail-898

type Article = {
  section: string;
  title: string[];
  copy: string[];
  x: number;
  y: number;
  width: number;
  size: number;
  serif?: boolean;
};

const ARTICLES: Article[] = [
  {
    section: '达闻 · 高铁媒体',
    title: ['永达传媒：', '以高铁超级地标媒体，', '重塑品牌线下传播高地'],
    copy: [
      '永达传媒总裁邹阿鹏在中国传媒大学案例访谈中谈到，高铁站的信息屏、站内灯箱、品牌列车和铁路12306可以沿一次出行串联起来，从购票一路延伸到抵达。',
      '超级LED大屏承担候车厅主视觉，进出站灯箱接续步行动线。旅客从安检口走到候车区，再由列车抵达另一座城市，沿途有多个机会遇见同一品牌。',
    ],
    x: 65, y: 158, width: 456, size: 44,
  },
  {
    section: '达例 · 裸眼三维创意',
    title: ['南京南站裸眼3D', '大屏出圈，解锁高铁', '创意地标新范式'],
    copy: [
      '候车厅的大画幅屏幕与旅客的仰视角度给三维画面留出发挥空间。创意利用虚拟边框、透视与光影，让产品仿佛跃出屏幕，进入站厅。',
      '2026年春节，永达传媒申报的粒上皇高铁裸眼3D案例，把年货主题带进春运旅途。广告亮相北京西、上海虹桥、杭州东等枢纽，让候车时段也能看到年节内容。',
    ],
    x: 1402, y: 158, width: 455, size: 48, serif: true,
  },
  {
    section: '高铁资讯 · 京沪枢纽',
    title: ['京沪超级枢纽联动：', '北京南站×上海虹桥站', '引爆亿级商旅流量'],
    copy: [
      '北京南站与上海虹桥站位于京沪高铁两端。进站、安检、候车与换乘串起商旅人群的连续接触点，信息大屏和灯箱可以沿着同一条动线分工呈现。',
      '在中国国际广告节的传媒趋势分享会上，永达传媒以高铁客流为切口，介绍如何在旅客必经的空间里组合不同画幅，让品牌进入旅客视线。',
    ],
    x: 65, y: 492, width: 456, size: 42, serif: true,
  },
  {
    section: '达闻 · 全国枢纽联动',
    title: ['多网合一·全域触达：', '深度布局杭州东、', '成都东全国核心枢纽'],
    copy: [
      '高铁站连接城际商旅，高速媒体延伸至公路出行，商圈媒体覆盖城市消费场景，铁路12306联结旅客的购票与出行服务。',
      '永达在杭州东、上海虹桥、南京南等站点的候车中心投放火箭柱创意。同一画面随不同站厅的空间展开，在旅客停留的位置形成连续的品牌识别。',
    ],
    x: 1402, y: 490, width: 455, size: 43,
  },
  {
    section: '达例 · 站厅与品牌内容',
    title: ['从媒介发布到内容爆发，', '百亿品牌抢占高铁第一视觉'],
    copy: [
      '在百亿品牌与新星品牌融合发展峰会上，永达传媒分享了以裸眼3D和内容营销丰富在途体验的实践。',
      '品牌从线上交易场走向线下文化场。节日、地域和旅途故事进入站厅，让大屏成为内容场。',
      '大屏呈现故事，灯箱接续动线，旅客的现场拍摄又把内容带回线上，让品牌记忆延伸为精神场。',
    ],
    x: 498, y: 708, width: 849, size: 48,
  },
];

const DIGEST: Article[] = [
  {
    section: '高铁资讯 · 媒体纵览',
    title: ['超级大屏走进候车厅'],
    copy: [
      '旅客信息大屏位于候车动线的视线交汇处。品牌画面依照站厅空间尺度与观看距离调整节奏，让高频出行场景呈现连续的媒体体验。',
      '从车站外立面到站厅内部，灯箱、大屏和列车共同串联旅客的出行片段。',
    ],
    x: 549, y: 159, width: 406, size: 29, serif: true,
  },
  {
    section: '达例 · 创意地标观察',
    title: ['从正视屏幕到仰望地标'],
    copy: [
      '大画幅给予创意空间。画面依据屏幕可视角度安排透视层次，把商品轮廓、光影和环境结构融到同一个观看视野。',
      '沿进出站通道布置的信息与品牌画面，把站厅停留与步行动线连接起来。',
    ],
    x: 981, y: 159, width: 388, size: 29, serif: true,
  },
  {
    section: '达闻 · 全域媒体',
    title: ['在途场景连接城市消费'],
    copy: [
      '高速通道、高铁站与城市商圈覆盖通勤、商旅及休闲出行。铁路12306贯穿购票与出行服务，线下媒体延伸到旅客看得见的空间。',
      '多网协同让品牌触达从一个屏幕走向一段旅程，再进入不同城市的消费场景。',
    ],
    x: 549, y: 382, width: 406, size: 29, serif: true,
  },
  {
    section: '高铁资讯 · 站点笔记',
    title: ['灯箱矩阵沿旅客动线展开'],
    copy: [
      '进站通廊提供连续画幅，候车区形成驻足视角，出站层接续落地信息。不同载体在同一场景中依次出现。',
      '创意按照不同站点的人群节奏和空间位置展开，由全国主题延伸出城市现场。',
    ],
    x: 981, y: 382, width: 388, size: 29, serif: true,
  },
];

const NewsColumn: React.FC<{ article: Article }> = ({ article }) => (
  <section style={{
    position: 'absolute', left: article.x, top: article.y, width: article.width,
    paddingTop: 7, borderTop: RULE,
  }}>
    <div style={{ display: 'inline-block', padding: '3px 10px', backgroundColor: COLORS.ink,
      color: COLORS.paperIvory, fontSize: 13, fontWeight: 750, letterSpacing: 2 }}>
      {article.section}
    </div>
    <h2 style={{
      margin: '7px 0 9px', fontFamily: article.serif ? SONG : FONTS.sans,
      fontSize: article.size, fontWeight: 900, lineHeight: 1.06, letterSpacing: '-0.045em',
    }}>
      {article.title.map((line) => <span key={line} style={{ display: 'block', whiteSpace: 'nowrap' }}>{line}</span>)}
    </h2>
    <div style={{
      borderTop: RULE, paddingTop: 6, display: 'grid',
      gridTemplateColumns: `repeat(${article.copy.length}, minmax(0, 1fr))`, gap: 13,
      fontFamily: SONG, fontWeight: 600, fontSize: 15, lineHeight: 1.48, textAlign: 'justify',
    }}>
      {article.copy.map((paragraph, index) => (
        <p key={paragraph} style={{ margin: 0, borderLeft: index > 0 ? RULE : undefined, paddingLeft: index > 0 ? 10 : 0 }}>
          {paragraph}
        </p>
      ))}
    </div>
  </section>
);

export const S16NewsBroadsheetBg: React.FC<{ opacity: number }> = ({ opacity }) => {
  if (!opacity) return null;
  return (
    <div aria-hidden style={{
      position: 'absolute', inset: 0, opacity, pointerEvents: 'none', color: COLORS.ink, fontFamily: FONTS.sans,
      maskImage: 'radial-gradient(ellipse 53% 58% at 51% 47%, rgba(0,0,0,.28), rgba(0,0,0,.56) 46%, #000 84%)',
    }}>
      <header style={{
        position: 'absolute', left: 65, right: 63, top: 32, height: 111,
        borderTop: `6px double ${COLORS.ink}`, borderBottom: `5px double ${COLORS.ink}`,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 28,
      }}>
        <div style={{ fontFamily: SONG, fontSize: 79, lineHeight: 1, fontWeight: 900, letterSpacing: 4, whiteSpace: 'nowrap' }}>
          永达传媒
        </div>
        <div style={{ flex: 1, paddingLeft: 23, borderLeft: RULE }}>
          <div style={{ fontSize: 39, fontWeight: 900, letterSpacing: 3 }}>高铁地标时代特刊</div>
          <div style={{ fontSize: 19, fontWeight: 750, letterSpacing: 3 }}>达闻 · 达例 · 全国高铁创意地标全记录</div>
        </div>
        <div style={{
          border: `3px double ${COLORS.accentRed}`, color: COLORS.accentRed,
          padding: '7px 12px', fontFamily: SONG, fontSize: 25, fontWeight: 900, letterSpacing: 4,
          transform: 'rotate(-4deg)',
        }}>
          特刊
        </div>
      </header>
      {[...ARTICLES, ...DIGEST].map((article) => <NewsColumn key={article.section} article={article} />)}
      <div style={{
        position: 'absolute', top: 159, left: 23, bottom: 28, borderLeft: RULE, paddingLeft: 5,
        writingMode: 'vertical-rl', letterSpacing: 6, fontSize: 18, fontWeight: 800,
      }}>
        全国高铁创意地标全记录
      </div>
      <div style={{
        position: 'absolute', top: 389, right: 24, bottom: 28, borderRight: RULE, paddingRight: 5,
        writingMode: 'vertical-rl', letterSpacing: 6, fontFamily: SONG, fontSize: 20, fontWeight: 900,
      }}>
        永达传媒 · 高铁地标时代特刊
      </div>
      <div style={{ position: 'absolute', left: 65, right: 63, bottom: 21, borderBottom: `4px double ${COLORS.ink}` }} />
    </div>
  );
};
