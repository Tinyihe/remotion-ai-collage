import { z } from 'zod';

export const mainVideoV2Schema = z.object({
  固定共享纸底: z.boolean().default(true),
  开启衔接动效: z.boolean().default(true),
  开启镜头运镜: z.boolean().default(true),
  运镜强度: z.number().min(0).max(1.5).step(0.05).default(1.0),
  开启配音: z.boolean().default(true),
  开启音效: z.boolean().default(true),
  音效音量: z.number().min(0).max(1.5).step(0.05).default(0.85),
  开启BGM: z.boolean().default(true),
  BGM版本: z.enum(['V1', 'V2']).default('V1'),
  BGM音量: z.number().min(0).max(0.6).step(0.02).default(0.24),
  显示衔接标签: z.boolean().default(false),
});

export type MainVideoV2Props = z.infer<typeof mainVideoV2Schema>;
