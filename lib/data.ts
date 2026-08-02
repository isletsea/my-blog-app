// lib/data.ts

// 1. 照片数据结构
export interface PhotoItem {
  id: string;
  title?: string;       // 可选
  description?: string; // 可选
  location?: string;    // 可选
  date: string;         // 拍摄时间 / 发布时间
  url: string;
  likes: number;
}

export const PHOTOS: PhotoItem[] = [
  {
    id: 'p1',
    title: '夏日晚霞与微风',
    description: '那天傍晚天边烧起了粉紫色的云，风里都是清甜的味道。',
    location: '海滨公园',
    date: '2026-07-15',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
    likes: 12
  },
  {
    id: 'p2',
    title: '街角的那家咖啡店',
    description: '藏在老巷深处，猫咪很乖。',
    location: '旧城区',
    date: '2026-06-20',
    url: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80',
    likes: 8
  },
  {
    id: 'p3',
    // 故意不传 title，测试无标题时的自适应
    description: '森林深处的晨光，树影斑驳。',
    date: '2026-05-12',
    url: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80',
    likes: 15
  }
];

// 2. 随笔数据结构
export interface EssayItem {
  id: string;
  title?: string;      // 可选：有标题显示标题，无标题直接预览内容小字
  content: string;     // 正文内容
  date: string;        // 发布时间
  likes: number;
}

export const ESSAYS: EssayItem[] = [
  {
    id: 'e1',
    title: '重新审视个人网站的意义：在算法时代的独立角落',
    content: `当所有人的注意力都被社交媒体的无尽下滑所俘获，打造一个属于自己的极简数字空间显得尤为可贵。

### 为什么我们需要个人空间？
在当下的互联网环境中，内容往往是被算法驱动和分配的。个人网站提供了一个无噪干扰的窗口，让我们可以完整地表达想法，记录真实的思考与生活轨迹。

### 极简设计的力量
牛奶白与薄荷绿的配色方案，旨在此空间中营造一种宁静、舒适的阅读氛围。没有弹窗广告，没有无休止的推荐系统，只有最纯粹的文字与光影。`,
    date: '2026-07-28',
    likes: 24
  },
  {
    id: 'e2',
    // 无标题随笔示例
    content: `今天天气很好，窗外的树叶在阳光下闪闪发光。突然意识到，很多焦虑其实都来自于对未来的过度预判。专注于手头正在做的小事，把每一天过得具体而充实，或许就是最好的解药。

顺便喝到了一杯很棒的特调，记录一下。`,
    date: '2026-06-15',
    likes: 19
  }
];

// 3. 动态数据结构
export interface DailyItem {
  id: string;
  content: string;      // 必填
  date: string;         // 发布时间
  time: string;         // 发布时刻
  images?: string[];    // 可选
  location?: string;    // 可选
  mood?: string;        // 可选
  likes: number;
}

export const DAILIES: DailyItem[] = [
  {
    id: 'd1',
    content: '周末跑去咖啡馆写代码，点了一杯抹茶拿铁。阳光刚好透过窗户洒下来，效率拉满的一天！☕🌿',
    date: '2026-07-30',
    time: '14:30',
    images: ['https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=800&q=80'],
    location: 'Corner Coffee',
    mood: '😊 惬意',
    likes: 9
  },
  {
    id: 'd2',
    // 纯文本，无地点无心情无图片
    content: '听了一下午落日飞车的歌，脑子空空的，但心情很放松。',
    date: '2026-07-22',
    time: '19:10',
    likes: 5
  }
];

// 4. 留言数据结构
export interface GuestbookItem {
  id: string;
  author: string;
  avatar: string;
  content: string;
  date: string;
  likes: number;
}

export const GUESTBOOK_MESSAGES: GuestbookItem[] = [
  {
    id: 'g1',
    author: 'Alex',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
    content: '网站排版和配色太好看啦！薄荷绿和白色的结合真的很让人眼前一亮，收藏了～',
    date: '2026-07-31 10:20',
    likes: 5
  },
  {
    id: 'g2',
    author: 'Mina',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mina',
    content: '摄影作品拍得很温暖，期待后续更新更多随笔！加油加油！✨',
    date: '2026-07-29 16:45',
    likes: 3
  }
];