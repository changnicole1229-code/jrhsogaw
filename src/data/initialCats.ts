/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Cat } from '../types';

export const INITIAL_CATS: Cat[] = [
  {
    id: 'cat_1',
    name: '咪咪 (Mimi)',
    breed: '米克斯橘貓 (Orange Tabby)',
    age: '1 歲',
    gender: '母',
    story: '在社區公園落單的小橘貓，個性極度親人、愛撒嬌。每次聽到人講話就會主動湊過來用頭蹭蹭，非常適合新手家庭。',
    description: '健康狀況良好，已施打第一劑疫苗、已結紮。喜歡玩逗貓棒，對貓薄荷特別狂熱。',
    image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=600',
    status: '待領養',
    likes: 24
  },
  {
    id: 'cat_2',
    name: '小黑 (Kuro)',
    breed: '賓士貓 (Tuxedo)',
    age: '8 個月',
    gender: '公',
    story: '穿著完美踢死兔白手套與白領口的小紳士。活潑好動、充滿好奇心，是個精力旺盛的探險家。',
    description: '已驅蟲，已施打三合一疫苗。愛吃肉泥，會主動用前腳拍拍人要食物，是個貼心的小吃貨。',
    image: 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&q=80&w=600',
    status: '領養審核中',
    likes: 18
  },
  {
    id: 'cat_3',
    name: '阿灰 (Ash)',
    breed: '英國短毛貓 (British Shorthair Mix)',
    age: '2 歲',
    gender: '公',
    story: '有著圓滾滾的大臉和厚實的灰色毛髮，看起來非常呆萌。平時是個優雅不吵鬧的貓咪，最喜歡在窗邊看著外面的小鳥曬太陽。',
    description: '已施打年度預防針，血檢各項指標正常。性格穩定、不太會哈氣，能與其他溫順的貓咪和平共處。',
    image: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&q=80&w=600',
    status: '待領養',
    likes: 31
  },
  {
    id: 'cat_4',
    name: '軟糖 (Gummy)',
    breed: '三花貓 (Calico)',
    age: '1.5 歲',
    gender: '母',
    story: '在下雨天被善心人士從紙箱救出的小女孩。性格較為慢熟、害羞，需要主人稍微給予耐心。一旦建立信任後，會像口香糖一樣黏著你。',
    description: '輕微敏感體質，建議餵食低敏無穀飼料，已結紮。非常喜歡紙箱與高處，性格溫柔乖巧。',
    image: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=600',
    status: '待領養',
    likes: 12
  },
  {
    id: 'cat_5',
    name: '歐利 (Oreo)',
    breed: '暹羅貓 (Siamese Mix)',
    age: '3 歲',
    gender: '公',
    story: '擁有漂亮的深藍色眼睛和極具特色的狐狸臉。智商極高，會自己開關門，非常有靈性。整天都想參與人類的生活，是一隻話癆貓。',
    description: '非常親人與黏人，在愛心家庭的陪伴下已重獲新生，順利找到永遠溫暖的新家。',
    image: 'https://images.unsplash.com/photo-1592194996308-7b43878e84a6?auto=format&fit=crop&q=80&w=600',
    status: '已被領養',
    likes: 45
  }
];
