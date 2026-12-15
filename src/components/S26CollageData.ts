export const S26_CUT_IMAGES = [
  { src: 'assets/v2_jimeng/s26_v3_01_coffee_closeup.jpg', label: '街头特写红咖啡杯' },
  { src: 'assets/v2_jimeng/s26_v3_06_taxi_topdown_street.jpg', label: '高空十字路口红轿跑' },
  { src: 'assets/v2_jimeng/s26_cut_07_pedestrian_fisheye.jpg', label: '街道鱼眼拎红袋' },
  { src: 'assets/v2_jimeng/s26_v3_04_subway_slowshutter_mid.jpg', label: '地铁慢门红郁金香' },
  { src: 'assets/v2_jimeng/s26_v3_08_spiral_stairs_lookup.jpg', label: '旋转楼梯红礼帽' },
  { src: 'assets/v2_jimeng/s26_v3_05_red_heels_crosswalk_macro.jpg', label: '斑马线贴地红高跟' },
  { src: 'assets/v2_jimeng/s26_v3_07_glass_bridge_telephoto.jpg', label: '玻璃天桥红大衣' },
  { src: 'assets/v2_jimeng/s26_v2_07_bike_commute_side.jpg', label: '都市骑行侧影红包' },
  { src: 'assets/v2_jimeng/s26_v3_03_escalator_geometry_top.jpg', label: '扶梯几何红双肩包' },
  { src: 'assets/v2_jimeng/s26_v3_09_scooter_motion_pan.jpg', label: '大道摇拍红踏板车' },
  { src: 'assets/v2_jimeng/s26_v3_02_luggage_station_low.jpg', label: '枢纽低角红登机箱' },
  { src: 'assets/v2_jimeng/s26_cut_08_pedestrian_umbrella.jpg', label: '俯拍红伞焦点' },
] as const;

export const S26_PAPER_BACKGROUND = 'radial-gradient(ellipse at 48% 42%, #F4F0E8 40%, #EAE4D8 100%)';
export const S26_TORN_PAPER = '#FAF6EE';

export const S26_TORN_EDGES = [
  'polygon(0.5% 1.8%, 8% 0.7%, 14% 1.3%, 22% 0%, 32% 1%, 41% 0.4%, 49% 1.2%, 61% 0%, 69% 1.1%, 77% 0.5%, 89% 1.4%, 98.6% 0.8%, 99.6% 8%, 99% 22%, 100% 39%, 99.1% 55%, 99.8% 70%, 99.3% 84%, 99.8% 98%, 94% 99.5%, 83% 98.7%, 74% 100%, 65% 99%, 55% 99.6%, 43% 98.8%, 34% 100%, 22% 99.1%, 12% 99.8%, 0.6% 98.6%, 0% 87%, 1% 72%, 0.3% 57%, 0.8% 39%, 0% 25%, 0.8% 11%)',
  'polygon(1.4% 0.7%, 9% 1.8%, 18% 0.4%, 25% 1%, 35% 0%, 45% 1.2%, 56% 0.3%, 62% 1.5%, 71% 0.6%, 82% 1.3%, 90% 0.2%, 99.3% 1.8%, 99% 15%, 100% 28%, 99.4% 43%, 99.9% 61%, 98.9% 78%, 99.6% 91%, 98.5% 99.3%, 90% 98.8%, 82% 100%, 72% 99.2%, 62% 99.8%, 49% 98.8%, 40% 99.7%, 29% 99.1%, 19% 100%, 10% 98.9%, 0.7% 99.3%, 1% 86%, 0.2% 75%, 0.8% 59%, 0% 40%, 1% 26%, 0.3% 13%)',
  'polygon(0.8% 1.2%, 8% 0.2%, 17% 1.5%, 28% 0.2%, 36% 1.3%, 47% 0.7%, 57% 1.5%, 66% 0%, 75% 0.9%, 84% 0.2%, 93% 1.4%, 99.1% 0.8%, 99.8% 13%, 99% 27%, 99.7% 41%, 98.9% 58%, 100% 72%, 99.3% 88%, 99.7% 98.9%, 91% 100%, 80% 99%, 71% 99.7%, 63% 98.7%, 51% 99.8%, 42% 99.2%, 31% 100%, 24% 98.8%, 13% 99.6%, 1.1% 99%, 0.2% 88%, 0.9% 75%, 0% 60%, 0.7% 43%, 0.2% 24%, 1% 12%)',
] as const;

// 1920 × 1080 画布，坐标为卡片左上角；imageIndex 指向 S26_CUT_IMAGES 中精选 8 张（含末帧衔接图）。
export const S26_COLLAGE_CARDS = [
  { imageIndex: 0, x: 76, y: 65, w: 510, h: 300, rot: -5.6, rotX: 9, rotY: -9, zIndex: 3, clipPath: S26_TORN_EDGES[0] },
  { imageIndex: 2, x: 522, y: 115, w: 512, h: 296, rot: 5.2, rotX: -7, rotY: 8, zIndex: 5, clipPath: S26_TORN_EDGES[1] },
  { imageIndex: 4, x: 945, y: 47, w: 500, h: 288, rot: -5, rotX: 7, rotY: -6, zIndex: 2, clipPath: S26_TORN_EDGES[2] },
  { imageIndex: 6, x: 1406, y: 104, w: 436, h: 268, rot: 6.1, rotX: -6, rotY: 8, zIndex: 4, clipPath: S26_TORN_EDGES[0] },
  { imageIndex: 3, x: 68, y: 455, w: 510, h: 307, rot: 5.4, rotX: -7, rotY: -8, zIndex: 6, clipPath: S26_TORN_EDGES[1] },
  { imageIndex: 9, x: 504, y: 518, w: 526, h: 310, rot: -4.9, rotX: 8, rotY: 8, zIndex: 7, clipPath: S26_TORN_EDGES[2] },
  { imageIndex: 7, x: 943, y: 420, w: 500, h: 295, rot: 4.6, rotX: -9, rotY: -7, zIndex: 1, clipPath: S26_TORN_EDGES[0] },
  { imageIndex: 11, x: 1341, y: 510, w: 505, h: 310, rot: -5.4, rotX: 7, rotY: 8, zIndex: 8, clipPath: S26_TORN_EDGES[1] },
] as const;
