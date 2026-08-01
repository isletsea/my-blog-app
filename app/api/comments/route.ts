export const runtime = 'edge';
import { NextResponse } from 'next/server';

// 模拟数据库（先存在内存中）
let comments = [
  { id: 1, name: '小明', content: '网站做得很棒！继续加油！', time: '10:00' },
];

// GET 请求：获取所有留言
export async function GET() {
  return NextResponse.json(comments);
}

// POST 请求：新增一条留言
export async function POST(request: Request) {
  const body = await request.json();
  const newComment = {
    id: Date.now(),
    name: body.name || '匿名访客',
    content: body.content,
    time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
  };
  
  // 将新留言加入数组开头
  comments.unshift(newComment);

  return NextResponse.json({ message: '留言成功！', comment: newComment });
}
