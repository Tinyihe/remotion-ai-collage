import React from 'react';
import { Composition } from 'remotion';
import { createMainVideoV2, getV2TotalDuration } from './MainVideoV2';
import type { MainVideoProps } from './schemas/mainVideoSchema';
import { mainVideoV2Schema } from './schemas/mainVideoV2Schema';
import { getStandaloneCompositions } from './studioScenes';
import { FPS, HEIGHT, WIDTH } from './timeline';

// Saved scene defaults driving the Main master composition and all 25 standalone Studio compositions.
const masterDefaults: MainVideoProps = {
      '合肥南入点帧': 147,
      '合肥南出点帧': 180,
      S01: {
        '配音延后帧': 40,
        '毛玻璃散去帧': 26,
        '涟漪起始帧': 44,
        '涟漪时长帧': 24,
        '切图间隔帧': 6,
        '撕纸起始帧': 115,
        '撕纸时长帧': 12,
        '人群视频倍速': 1,
        '纸质描边宽': 5,
        '显示红圈光环': false,
        '中央主楼': {
          '显示': true,
          '出场帧': 131,
          '左右X': 0,
          '上下Y': 0,
          '缩放': 1,
        },
        '左前悬挑楼': {
          '显示': true,
          '出场帧': 129,
          '左右X': 0,
          '上下Y': 0,
          '缩放': 1,
        },
        '左中复古楼': {
          '显示': true,
          '出场帧': 123,
          '左右X': 0,
          '上下Y': 0,
          '缩放': 1,
        },
        '左内次塔': {
          '显示': true,
          '出场帧': 123,
          '左右X': 0,
          '上下Y': 0,
          '缩放': 1,
        },
        '右内次塔': {
          '显示': true,
          '出场帧': 123,
          '左右X': 0,
          '上下Y': 0,
          '缩放': 1,
        },
        '右前弧形楼': {
          '显示': true,
          '出场帧': 129,
          '左右X': 0,
          '上下Y': 0,
          '缩放': 1,
        },
      },
      'S02-03': {
        '转场模式': '吸入电视机',
        '穿梭加速帧': 42,
        '转场聚拢帧': 68,
        '电视机定格帧': 94,
        '屏海穿梭速度': 1,
        '贴纸描边宽': 5,
        '电视机人X': 0,
        '电视机人Y': 0,
        '电视机人缩放': 1,
        '显示成交环绕标签': true,
      },
      S04: {
        '人物素材': '上海安福路墨镜时尚女生(GPT)',
        '城市素材': '双层清透纵深城市(GPT)',
        '城市上升帧': 2,
        '人物出场帧': 18,
        '竖琴线条起始帧': 30,
        '近景城市透明度': 0.9,
        '远景城市透明度': 0.75,
        '城市缩放': 1,
        '人物X': 0,
        '人物Y': 0,
        '人物缩放': 1,
        '琴弦密度': 92,
        '天花板高度Y': 235,
        '显示天花板压制条': true,
        '显示红利见顶标题': true,
        '红利见顶出场帧': 38,
        '红利见顶字号': 112,
      },
      S05: {
        '中心圆配色': '莫兰迪烟灰粉陶',
        '圆环展开帧': 2,
        '楼群汇聚帧': 8,
        '高铁驶入帧': 16,
        '行人汇聚帧': 24,
        '中心圆X': 0,
        '中心圆Y': 0,
        '中心圆缩放': 1,
        '高铁X': 0,
        '高铁Y': 0,
        '高铁缩放': 1,
        '左侧行人缩放': 1,
        '右侧行人缩放': 1,
        '显示向心引力环': true,
      },
      S06: {
        '呈现模式': 'V5_V2立体黑白江城+真实云层',
        '地标显现帧': 14,
        '飞鸟入画帧': 18,
        '云海视差幅度': 1,
        '叠加即梦云海氛围': 0,
        '右主地标X': 0,
        '右主地标Y': 0,
        '右主地标缩放': 1,
        '左次地标X': 0,
        '左次地标Y': 0,
        '左次地标缩放': 0.88,
        '飞鸟速度倍率': 1,
        '显示前景振翅单鸟': true,
      },
      S07: {
        '显示朱红连线': false,
        '显示城市角标': false,
        '纽约时代广场': {
          '显示': true,
          '标题': '纽约时代广场巨幕',
          '出场帧': 6,
          '左右X': 0,
          '上下Y': 0,
          '缩放': 1,
          '角度': -1,
        },
        '伦敦皮卡迪利': {
          '显示': true,
          '标题': '伦敦皮卡迪利弧屏',
          '出场帧': 28,
          '左右X': 0,
          '上下Y': 0,
          '缩放': 1,
          '角度': 1,
        },
        '东京涩谷': {
          '显示': true,
          '标题': '东京涩谷十字路口',
          '出场帧': 54,
          '左右X': 0,
          '上下Y': 0,
          '缩放': 1,
          '角度': 0.5,
        },
        '拉斯维加斯球体': {
          '显示': true,
          '标题': '拉斯维加斯 MSG Sphere',
          '出场帧': 76,
          '左右X': 0,
          '上下Y': 0,
          '缩放': 1,
          '角度': -1,
        },
      },
      S08: {
        '左移起始帧': 66,
        '左移时长帧': 22,
        '视频切换帧数': 26,
        '红线层数': 5,
        '红线往复幅度': 1,
        '居中缩放': 1.06,
        '左移目标X': -410,
        '左移后缩放': 0.84,
        '手机上下Y': -30,
        '显示右侧文案': true,
        '右侧文案第一行': '顶级的品牌',
        '右侧文案第二行': '顶级的位置',
        '第一行出现帧': 74,
        '第二行出现帧': 106,
      },
      S09: {
        '呈现模式': 'V2_平行高铁+五城高速穿梭',
        '高铁垂直Y': 40,
        '高铁缩放': 1.04,
        '城市垂直Y': 0,
        '城市缩放': 1,
        '高速模糊强度': 68,
        '切换模糊帧数': 14,
        '城市巡航漂移px': 110,
        '穿梭城市数量': 5,
        '显示高速动态线': true,
        '高铁入画帧': 14,
        '高铁横穿时长帧': 78,
        '显示朱红速度带': true,
        '显示揭示城市群': true,
      },
      S10: {
        '呈现模式': 'V3_低视角无人站厅+背影纵深人流',
        '显示顶部站牌': true,
        '站牌文案': '聚焦城市门户',
        '站牌入画帧': 10,
        '站牌下拉时长': 20,
        '站牌Y偏移': 0,
        '站牌缩放': 1,
        '站牌字号': 96,
        '灭点Y坐标': 560,
        '站厅推镜幅度': 0.06,
        '远景人群模糊度': 5,
        '远景人群流速': 35,
        '旅客入画帧': 14,
        '汇聚纵深速度': 1,
        '显示朱红透视框': false,
        '旅客位置': {
          '左前灰外套': {
            '脚点X': 155,
            '景深Y': 370,
          },
          '左中米色风衣': {
            '脚点X': 640,
            '景深Y': 336,
          },
          '右前深色长风衣': {
            '脚点X': 1735,
            '景深Y': 405,
          },
          '中央黑背包': {
            '脚点X': 988,
            '景深Y': 203,
          },
          '右中浅深衣双人组': {
            '脚点X': 1250,
            '景深Y': 230,
          },
          '右侧双人组': {
            '脚点X': 1518,
            '景深Y': 168,
          },
          '左侧连帽旅客': {
            '脚点X': 282,
            '景深Y': 145,
          },
          '右后双人组': {
            '脚点X': 1405,
            '景深Y': 106,
          },
          '中左斜挎包旅客': {
            '脚点X': 780,
            '景深Y': 99,
          },
          '右远多人组': {
            '脚点X': 1110,
            '景深Y': 57,
          },
          '左远三人组': {
            '脚点X': 845,
            '景深Y': 53,
          },
          '远处银箱旅客': {
            '脚点X': 923,
            '景深Y': 64,
          },
          '远处单人背影': {
            '脚点X': 1044,
            '景深Y': 48,
          },
        },
      },
      S11: {
        '标题文案': '抢占用户第一注意力',
        '标题字体': '优设标题黑',
        '标题字号': 118,
        '标题字距': 7,
        '标题颜色': '#FFFFFF',
        '标题描边颜色': '#1C1B1A',
        '标题描边宽度': 9,
        '标题X': 0,
        '标题Y': 0,
        '放大镜入画帧': 4,
        '放大镜X': 0,
        '放大镜Y': 0,
        '放大镜缩放': 1,
        '显示聚焦红环': false,
      },
      'S12-13': {
        '单段播放帧数': 34,
        '显示站点角标': false,
      },
      S14: {
        '定格卡点帧': 4,
        '转绘时长帧': 15,
        '取景框显现帧': 48,
        '人群入画帧': 34,
        '人群上下Y': 0,
        '显示取景对焦框': false,
      },
      S15: {
        '配音延后帧': 13,
        '下拉起始帧': 0,
        '下拉时长帧': 27,
        '猫咪视频起始偏移帧': 0,
        '城市整体高度缩放': 1,
        '显示手撕接缝边': false,
      },
      S16: {
        '地图推镜幅度': 0.08,
        '标注起始帧': 30,
        '显示城市标注名': true,
        '特写缩放': 3.4,
        '特写时长帧': 22,
        '拉远结束帧': 100,
      },
      S17: {
        '第2页切换帧': 62,
        '第3页切换帧': 112,
        '第4页切换帧': 162,
        '照片微推幅度': 0.06,
        '显示页码与折痕': false,
      },
      S18: {
        '隧道形态': '圆柱滚筒隧道(图1)',
        '推进速度': 1.2,
        '滚动转速': 25,
        '泛黄做旧强度': 0.24,
        '显示大标题': true,
        '主标题文字': '全时空吸睛传播',
        '显示朱红装饰线': true,
      },
      'S19-20': {
        '圆内画面模式': '黑白俯拍人群',
        'S20切换帧': 38,
        '圆盘缩放': 1,
        '旋转速度': 1,
      },
      S21: {
        '视频倍速': 1.64,
        '视频起始帧偏移': 38,
        '镜头微推幅度': 0.04,
        '显示胶片压边': true,
      },
      S22: {
        '手机弹出帧': 4,
        '贴纸爆发帧': 12,
        '手机缩放': 1,
        '显示立体环线': true,
        '环绕速度': 1,
      },
      S23: {
        '首块倾倒帧': 10,
        '连锁间隔帧': 6,
        '转盘转速': 1,
        '骨牌缩放': 1,
        '显示扩散红线': true,
        '显示刻度轨道': true,
      },
      S24: {
        '单段播放帧数': 46,
        '微推镜幅度': 0.05,
        '显示角标': false,
      },
      S25: {
        '隧道形态': '双侧斜向城市廊道',
        '显示主标题': true,
        '主标题文字': '高铁地标营销时代',
        '高铁缩放': 1,
        '隧道推进速度': 1,
        '显示杂志细框': true,
      },
      S26: {
        '单切帧数': 5,
        '显示纸媒胶片边': false,
      },
      S27: {
        '转场切换帧': 59,
        '广告牌倒下帧': 82,
        '人物立起帧': 94,
      },
      'S28-29': {
        'Logo出场帧': 188,
        'Logo缩放': 1,
        '显示底部暗纹城市': true,
      },
};

const MainVideoV2Bound = createMainVideoV2(masterDefaults);
const standalone = getStandaloneCompositions(masterDefaults);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Main"
        component={MainVideoV2Bound}
        schema={mainVideoV2Schema}
        defaultProps={{
          '固定共享纸底': true,
          '开启衔接动效': true,
          '开启镜头运镜': true,
          '运镜强度': 1,
          '开启配音': true,
          '开启音效': true,
          '音效音量': 0.85,
          '开启BGM': false,
          'BGM版本': 'V2' as const,
          'BGM音量': 0.24,
          '显示衔接标签': false,
        }}
        durationInFrames={getV2TotalDuration(masterDefaults)}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition {...standalone['S01']} id="S01"
        defaultProps={{ 导出图层: 'all', 开启配音: true }}
      />
      <Composition {...standalone['S02-03']} id="S02-03"
        defaultProps={{ 导出图层: 'all', 开启配音: true }}
      />
      <Composition {...standalone['S04']} id="S04"
        defaultProps={{ 导出图层: 'all', 开启配音: true }}
      />
      <Composition {...standalone['S05']} id="S05"
        defaultProps={{ 导出图层: 'all', 开启配音: true }}
      />
      <Composition {...standalone['S06']} id="S06"
        defaultProps={{ 导出图层: 'all', 开启配音: true }}
      />
      <Composition {...standalone['S07']} id="S07"
        defaultProps={{ 导出图层: 'all', 开启配音: true }}
      />
      <Composition {...standalone['S08']} id="S08"
        defaultProps={{ 导出图层: 'all', 开启配音: true }}
      />
      <Composition {...standalone['S09']} id="S09"
        defaultProps={{ 导出图层: 'all', 开启配音: true }}
      />
      <Composition {...standalone['S10']} id="S10"
        defaultProps={{ 导出图层: 'all', 开启配音: true }}
      />
      <Composition {...standalone['S11']} id="S11"
        defaultProps={{ 导出图层: 'all', 开启配音: true }}
      />
      <Composition {...standalone['S12-13']} id="S12-13"
        defaultProps={{ 导出图层: 'all', 开启配音: true }}
      />
      <Composition {...standalone['S14']} id="S14"
        defaultProps={{ 导出图层: 'all', 开启配音: true }}
      />
      <Composition {...standalone['S15']} id="S15"
        defaultProps={{ 导出图层: 'all', 开启配音: true }}
      />
      <Composition {...standalone['S16']} id="S16"
        defaultProps={{
          '导出图层': 'all' as const,
          '开启配音': true,
          '显示高铁贴纸元素': true,
        }}
      />
      <Composition {...standalone['S17']} id="S17"
        defaultProps={{ 导出图层: 'all', 开启配音: true }}
      />
      <Composition {...standalone['S18']} id="S18"
        defaultProps={{ 导出图层: 'all', 开启配音: true }}
      />
      <Composition {...standalone['S19-20']} id="S19-20"
        defaultProps={{ 导出图层: 'all', 开启配音: true }}
      />
      <Composition {...standalone['S21']} id="S21"
        defaultProps={{ 导出图层: 'all', 开启配音: true }}
      />
      <Composition {...standalone['S22']} id="S22"
        defaultProps={{ 导出图层: 'all', 开启配音: true }}
      />
      <Composition {...standalone['S23']} id="S23"
        defaultProps={{ 导出图层: 'all', 开启配音: true }}
      />
      <Composition {...standalone['S24']} id="S24"
        defaultProps={{ 导出图层: 'all', 开启配音: true }}
      />
      <Composition {...standalone['S25']} id="S25"
        defaultProps={{ 导出图层: 'all', 开启配音: true }}
      />
      <Composition {...standalone['S26']} id="S26"
        defaultProps={{ 导出图层: 'all', 开启配音: true }}
      />
      <Composition {...standalone['S27']} id="S27"
        defaultProps={{ 导出图层: 'all', 开启配音: true }}
      />
      <Composition {...standalone['S28-29']} id="S28-29"
        defaultProps={{ 导出图层: 'all', 开启配音: true }}
      />
    </>
  );
};
