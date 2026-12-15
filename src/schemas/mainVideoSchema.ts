import { z } from 'zod';
import { scene01Schema } from './scene01Schema';
import { scene02Schema } from './scene02Schema';
import { s04Schema } from './s04Schema';
import { s05Schema } from './s05Schema';
import { s06Schema } from './s06Schema';
import { s07Schema } from './s07Schema';
import { s08Schema } from './s08Schema';
import { s09Schema } from './s09Schema';
import { s10Schema } from './s10Schema';
import { s11Schema } from './s11Schema';
import { s14Schema } from './s14Schema';
import { s15Schema } from './s15Schema';
import { s16Schema } from './s16Schema';
import { s17Schema } from './s17Schema';
import { s18Schema } from './s18Schema';
import { s19Schema } from './s19Schema';
import { s21Schema } from './s21Schema';
import { s22Schema } from './s22Schema';
import { s23Schema } from './s23Schema';
import { s24Schema } from './s24Schema';
import { s25Schema } from './s25Schema';
import { s26Schema } from './s26Schema';
import { s27Schema } from './s27Schema';
import { s2829Schema } from './s2829Schema';
import { hefeiTrimSchema, s1213Schema } from './s1213Schema';

export const studioSceneSchemas = {
  S01: scene01Schema,
  'S02-03': scene02Schema,
  S04: s04Schema,
  S05: s05Schema,
  S06: s06Schema,
  S07: s07Schema,
  S08: s08Schema,
  S09: s09Schema,
  S10: s10Schema,
  S11: s11Schema,
  'S12-13': s1213Schema,
  S14: s14Schema,
  S15: s15Schema,
  S16: s16Schema,
  S17: s17Schema,
  S18: s18Schema,
  'S19-20': s19Schema,
  S21: s21Schema,
  S22: s22Schema,
  S23: s23Schema,
  S24: s24Schema,
  S25: s25Schema,
  S26: s26Schema,
  S27: s27Schema,
  'S28-29': s2829Schema,
};

const standaloneControls = { 导出图层: true, 开启配音: true } as const;

export const mainVideoSchema = z.object({
  ...hefeiTrimSchema.shape,
  S01: scene01Schema.omit(standaloneControls),
  'S02-03': scene02Schema.omit(standaloneControls),
  S04: s04Schema.omit(standaloneControls),
  S05: s05Schema.omit(standaloneControls),
  S06: s06Schema.omit(standaloneControls),
  S07: s07Schema.omit(standaloneControls),
  S08: s08Schema.omit(standaloneControls),
  S09: s09Schema.omit(standaloneControls),
  S10: s10Schema.omit(standaloneControls),
  S11: s11Schema.omit(standaloneControls),
  'S12-13': s1213Schema.omit({ ...standaloneControls, 合肥南入点帧: true, 合肥南出点帧: true }),
  S14: s14Schema.omit({ ...standaloneControls, 合肥南出点帧: true }),
  S15: s15Schema.omit(standaloneControls),
  S16: s16Schema.omit(standaloneControls),
  S17: s17Schema.omit(standaloneControls),
  S18: s18Schema.omit(standaloneControls),
  'S19-20': s19Schema.omit(standaloneControls),
  S21: s21Schema.omit(standaloneControls),
  S22: s22Schema.omit(standaloneControls),
  S23: s23Schema.omit(standaloneControls),
  S24: s24Schema.omit(standaloneControls),
  S25: s25Schema.omit(standaloneControls),
  S26: s26Schema.omit(standaloneControls),
  S27: s27Schema.omit(standaloneControls),
  'S28-29': s2829Schema.omit(standaloneControls),
});

export type MainVideoProps = z.infer<typeof mainVideoSchema>;
export type StudioSceneId = keyof typeof studioSceneSchemas;
export type StudioSceneProps = {
  [Id in StudioSceneId]: z.infer<(typeof studioSceneSchemas)[Id]>;
};
