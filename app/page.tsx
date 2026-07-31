'use client';

import { useState, useEffect } from 'react';

// 定义留言的类型结构
interface Comment {
  id: number;
  name: string;
  content: string;
  time: string;
}

export default function Home() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [name, setName] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);

  // 1. 页面加载时调用后端 GET 接口获取留言列表
  const fetchComments = async () => {
    const res = await fetch('/api/comments');
    const data = await res.json();
    setComments(data);
  };

  useEffect(() => {
    fetchComments();
  }, []);

  // 2. 提交留言，调用后端 POST 接口
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setLoading(true);
    await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, content }),
    });

    setName('');
    setContent('');
    setLoading(false);
    fetchComments(); // 重新加载列表
  };

  return (
    <main className="min-h-screen bg-gray-50 text-gray-800 p-8 md:p-16">
      <div className="max-w-3xl mx-auto space-y-12">
        {/* 个人简介模块 */}
        <section className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">👋 你好，我是 Islet！</h1>
          <p className="text-gray-600 leading-relaxed mb-4">
            欢迎来到我的个人网站！这里是我记录技术探索、分享想法以及测试各种有趣的交互应用的小天地。
          </p>
          <div className="flex gap-3">
            <span className="px-3 py-1 bg-blue-50 text-blue-600 text-sm font-medium rounded-full">前端开发</span>
            <span className="px-3 py-1 bg-green-50 text-green-600 text-sm font-medium rounded-full">后端 API</span>
            <span className="px-3 py-1 bg-purple-50 text-purple-600 text-sm font-medium rounded-full">全栈探索</span>
          </div>
        </section>

        {/* 互动留言板模块（前后端数据交互） */}
        <section className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 space-y-6">
          <h2 className="text-2xl font-bold text-gray-900">💬 互动留言板</h2>

          {/* 表单 */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <input
                type="text"
                placeholder="你的名字（可选）"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <textarea
                placeholder="写下你想对我说的话..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition disabled:opacity-50"
            >
              {loading ? '发送中...' : '提交留言'}
            </button>
          </form>

          {/* 留言列表展示 */}
          <div className="pt-4 border-t border-gray-100 space-y-3">
            <h3 className="text-sm font-semibold text-gray-400">所有留言（{comments.length}）</h3>
            {comments.map((item) => (
              <div key={item.id} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-semibold text-gray-800">{item.name}</span>
                  <span className="text-xs text-gray-400">{item.time}</span>
                </div>
                <p className="text-gray-600 text-sm">{item.content}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}