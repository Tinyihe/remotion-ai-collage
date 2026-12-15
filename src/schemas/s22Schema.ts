import { z } from 'zod';

export const S22LayerEnum = z.enum([
  'all',
  'gray_backdrop',
  'phone_trending',
  'social_stickers',
]);
export type S22RenderLayer = z.infer<typeof S22LayerEnum>;

/**
 * S22（102.72s–104.96s，56 帧 @ 25fps）中文调参面板 Schema
 * 分镜：接 S21 画面，背景整体变灰，画面定格为手机屏幕中的照片，周围弹出爱心、点赞等互动贴纸
 * 旁白：「再到线上线下话题发酵」
 */
export const s22Schema = z.object({
  导出图层: S22LayerEnum.describe(
    'all=完整合成 | gray_backdrop=成都站定格变灰背景 | phone_trending=居中撕纸手机框与屏内定格照片(透明底) | social_stickers=前后立体环线与6个互动贴纸(透明底)'
  ),
  开启配音: z.boolean().describe('是否启用配音与音效'),
  手机弹出帧: z.number().min(0).max(25).step(1).describe('手机框定格切入的起始帧（默认 4）'),
  贴纸爆发帧: z.number().min(4).max(35).step(1).describe('爱心/点赞/热门互动贴纸四周弹跳爆发的起始帧（默认 12）'),
  手机缩放: z.number().min(0.7).max(1.3).step(0.05).describe('居中手机整体缩放比例（默认 1.0）'),
  显示立体环线: z.boolean().describe('是否显示破二维 3D 立体倾斜环绕红线（默认 true）'),
  环绕速度: z.number().min(0).max(2.5).step(0.1).describe('立体环线流光与 6 枚彩色图标绕手机公转速度倍率（默认 1.0）'),
});

export type S22Props = z.infer<typeof s22Schema>;

export const DEFAULT_S22_PROPS: S22Props = {
  导出图层: 'all',
  开启配音: true,
  手机弹出帧: 4,
  贴纸爆发帧: 12,
  手机缩放: 1.0,
  显示立体环线: true,
  环绕速度: 1.0,
};
