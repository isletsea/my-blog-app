'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LogIn, BookOpen, Camera, Heart, MessageSquare, Info,
  X, MapPin, Calendar, ThumbsUp, Send, ArrowRight, User, Sparkles,
  Edit3, Check, LogOut, Mail, Phone, Settings, Gift, Compass, Flame, Wand2, MessageCircle, Plus, Upload, Image as ImageIcon
} from 'lucide-react';
import DynamicBackground from '@/components/DynamicBackground';
import { PHOTOS as INITIAL_PHOTOS, ESSAYS as INITIAL_ESSAYS, DAILIES as INITIAL_DAILIES, GUESTBOOK_MESSAGES, PhotoItem, EssayItem } from '@/lib/data';

// 👑 预设 OWNER 账号
const OWNER_ACCOUNT = {
  email: 'isla@example.com',
  phone: '13800000000',
};

const NAV_ITEMS = [
  { id: 'introduction', label: 'Introduction', icon: Info },
  { id: 'daily', label: 'Daily Life', icon: Heart },
  { id: 'photograph', label: 'Photograph', icon: Camera },
  { id: 'essay', label: 'Essay', icon: BookOpen },
  { id: 'guestbook', label: 'Guestbook', icon: MessageSquare },
  { id: 'about', label: 'About ISLA', icon: User },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState('introduction');

  // 内容数据
  const [dailies, setDailies] = useState(INITIAL_DAILIES);
  const [photos, setPhotos] = useState(INITIAL_PHOTOS);
  const [essays, setEssays] = useState(INITIAL_ESSAYS);

  // 用户登录与身份状态
  const [currentUser, setCurrentUser] = useState<{
    name: string;
    avatar: string;
    role: 'owner' | 'guest';
    email: string;
    phone: string;
  } | null>(null);

  // 登录 Modal 弹窗
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [loginForm, setLoginForm] = useState({ account: '', password: '' });

  // 注册表单
  const [regForm, setRegForm] = useState({
    registerType: 'phone' as 'phone' | 'email',
    account: '',
    code: '',
    username: '',
    password: '',
    confirmPassword: '',
  });

  // 发布弹窗控制
  const [activeUploadModal, setActiveUploadModal] = useState<'daily' | 'photo' | 'essay' | null>(null);

  // 新增 Daily 表单
  const [newDaily, setNewDaily] = useState({ content: '', mood: '🌿 愉悦', location: '杭州', image: '' });
  // 新增 Photo 表单
  const [newPhoto, setNewPhoto] = useState({ title: '', url: '', location: '杭州', description: '' });
  // 新增 Essay 表单
  const [newEssay, setNewEssay] = useState({ title: '', content: '' });

  // 本地文件上传控件引用
  const photoFileInputRef = useRef<HTMLInputElement>(null);
  const dailyFileInputRef = useRef<HTMLInputElement>(null);
  const avatarFileInputRef = useRef<HTMLInputElement>(null);

  // 个人中心 Modal
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: '', email: '', phone: '', avatar: '' });
  const [changeBindType, setChangeBindType] = useState<'email' | 'phone' | null>(null);
  const [bindCode, setBindCode] = useState('');
  const [bindCountdown, setBindCountdown] = useState(0);

  // 验证码倒计时
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  useEffect(() => {
    if (bindCountdown > 0) {
      const timer = setTimeout(() => setBindCountdown(bindCountdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [bindCountdown]);

  // 全局 Toast 提示
  const [showToast, setShowToast] = useState<{ show: boolean; msg: string }>({ show: false, msg: '' });

  const triggerToast = (msg: string) => {
    setShowToast({ show: true, msg });
    setTimeout(() => setShowToast({ show: false, msg: '' }), 3000);
  };

  // 发送注册验证码
  const handleSendCode = () => {
    if (!regForm.account) {
      triggerToast(`请输入${regForm.registerType === 'phone' ? '手机号' : '邮箱'}`);
      return;
    }
    setCountdown(60);
    triggerToast(`验证码已发送（测试码：1234）`);
  };

  // 发送改绑验证码
  const handleSendBindCode = (type: 'email' | 'phone') => {
    const value = type === 'email' ? profileForm.email : profileForm.phone;
    if (!value) {
      triggerToast(`请输入需要绑定的${type === 'email' ? '邮箱' : '手机号'}`);
      return;
    }
    setBindCountdown(60);
    triggerToast(`改绑验证码已发送（测试码：8888）`);
  };

  // ABOUT ISLA 板块数据
  const [isEditingAbout, setIsEditingAbout] = useState(false);
  const [aboutData, setAboutData] = useState({
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Isla',
    name: 'ISLA',
    motto: '“在光影与代码之间，寻找安放灵魂的解药。”',
    birthday: '10月24日',
    constellation: '天蝎座 ♏',
    interests: '摄影、独立开发、特调咖啡、看展、记录生活',
    wishes: '看一次极光，写一部属于自己的作品，保持自由与独立。',
    messageToVisitors: '欢迎来到我的私人空间。这里没有繁杂的算法推荐，只有纯粹的日常与思考。希望你在这里能获得片刻的宁静与灵感 ✨',
  });

  // 灯箱预览
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);

  // 文章详情
  const [selectedEssay, setSelectedEssay] = useState<EssayItem | null>(null);

  // 点赞数据
  const [likesData, setLikesData] = useState<{ [key: string]: number }>({
    ...INITIAL_DAILIES.reduce((acc, d) => ({ ...acc, [d.id]: d.likes }), {}),
    ...INITIAL_PHOTOS.reduce((acc, p) => ({ ...acc, [p.id]: p.likes }), {}),
    ...INITIAL_ESSAYS.reduce((acc, e) => ({ ...acc, [e.id]: e.likes }), {}),
    ...GUESTBOOK_MESSAGES.reduce((acc, g) => ({ ...acc, [g.id]: g.likes }), {}),
  });

  const [userLikedMap, setUserLikedMap] = useState<{ [key: string]: boolean }>({});

  const handleToggleLike = (id: string) => {
    if (!currentUser) {
      triggerToast('请先登录后再体验点赞功能哦～');
      setShowAuthModal(true);
      return;
    }
    const hasLiked = !!userLikedMap[id];
    setUserLikedMap(prev => ({ ...prev, [id]: !hasLiked }));
    setLikesData(prev => ({
      ...prev,
      [id]: (prev[id] || 0) + (hasLiked ? -1 : 1)
    }));
  };

  // 本地文件转 Base64 读取
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, callback: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        if (uploadEvent.target?.result) {
          callback(uploadEvent.target.result as string);
          triggerToast('📷 图片选择成功！');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // 登录提交
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginForm.account || !loginForm.password) {
      triggerToast('⚠️ 请填写账号和密码');
      return;
    }

    const inputAccount = loginForm.account.trim();
    const isOwner = inputAccount === OWNER_ACCOUNT.email || inputAccount === OWNER_ACCOUNT.phone;

    const userObj = {
      name: isOwner ? 'ISLA' : '访客朋友',
      avatar: isOwner
        ? 'https://api.dicebear.com/7.x/avataaars/svg?seed=Isla'
        : 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
      role: isOwner ? ('owner' as const) : ('guest' as const),
      email: inputAccount.includes('@') ? inputAccount : (isOwner ? OWNER_ACCOUNT.email : ''),
      phone: !inputAccount.includes('@') ? inputAccount : (isOwner ? OWNER_ACCOUNT.phone : ''),
    };

    setCurrentUser(userObj);
    setProfileForm({ name: userObj.name, email: userObj.email, phone: userObj.phone, avatar: userObj.avatar });

    if (isOwner) {
      triggerToast('👑 欢迎回来，ISLA！');
    } else {
      triggerToast('✨ 登录成功！欢迎访问 ISLA SPACE。');
    }

    setShowAuthModal(false);
    setLoginForm({ account: '', password: '' });
  };

  // 注册提交
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regForm.account) {
      triggerToast(`⚠️ 请输入${regForm.registerType === 'phone' ? '手机号' : '邮箱'}`);
      return;
    }
    if (!regForm.code) {
      triggerToast('⚠️ 请输入验证码');
      return;
    }
    if (!regForm.password) {
      triggerToast('⚠️ 请设置密码');
      return;
    }
    if (regForm.password !== regForm.confirmPassword) {
      triggerToast('⚠️ 两次输入的密码不一致');
      return;
    }

    const inputAccount = regForm.account.trim();
    const isOwner = inputAccount === OWNER_ACCOUNT.email || inputAccount === OWNER_ACCOUNT.phone;

    const userObj = {
      name: regForm.username || (isOwner ? 'ISLA' : '新访客'),
      avatar: isOwner
        ? 'https://api.dicebear.com/7.x/avataaars/svg?seed=Isla'
        : 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + regForm.username,
      role: isOwner ? ('owner' as const) : ('guest' as const),
      email: regForm.registerType === 'email' ? inputAccount : '',
      phone: regForm.registerType === 'phone' ? inputAccount : '',
    };

    setCurrentUser(userObj);
    setProfileForm({ name: userObj.name, email: userObj.email, phone: userObj.phone, avatar: userObj.avatar });

    triggerToast(isOwner ? '👑 ISLA 账号注册并登录成功！' : '🎉 注册成功！已自动登录');
    setShowAuthModal(false);
    setRegForm({
      registerType: 'phone',
      account: '',
      code: '',
      username: '',
      password: '',
      confirmPassword: '',
    });
  };

  // 新增 Daily
  const handleAddDaily = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDaily.content) {
      triggerToast('⚠️ 请填写动态内容');
      return;
    }
    const item = {
      id: 'd-' + Date.now(),
      date: new Date().toISOString().split('T')[0],
      time: new Date().toTimeString().slice(0, 5),
      content: newDaily.content,
      images: newDaily.image ? [newDaily.image] : [],
      mood: newDaily.mood,
      location: newDaily.location,
      likes: 0,
    };
    setDailies([item, ...dailies]);
    triggerToast('🎉 新动态发布成功！');
    setActiveUploadModal(null);
    setNewDaily({ content: '', mood: '🌿 愉悦', location: '杭州', image: '' });
  };

  // 新增 Photo
  const handleAddPhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhoto.url) {
      triggerToast('⚠️ 请选择或上传图片');
      return;
    }
    const item: PhotoItem = {
      id: 'p-' + Date.now(),
      url: newPhoto.url,
      title: newPhoto.title || '',
      description: newPhoto.description,
      date: new Date().toISOString().split('T')[0],
      location: newPhoto.location,
      likes: 0,
    };
    setPhotos([item, ...photos]);
    triggerToast('📷 照片上传成功！');
    setActiveUploadModal(null);
    setNewPhoto({ title: '', url: '', location: '杭州', description: '' });
  };

  // 新增 Essay
  const handleAddEssay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEssay.content) {
      triggerToast('⚠️ 请填写随笔内容');
      return;
    }
    const item: EssayItem = {
      id: 'e-' + Date.now(),
      title: newEssay.title || '',
      content: newEssay.content,
      date: new Date().toISOString().split('T')[0],
      likes: 0,
    };
    setEssays([item, ...essays]);
    triggerToast('✍️ 随笔发表成功！');
    setActiveUploadModal(null);
    setNewEssay({ title: '', content: '' });
  };

  // 保存个人资料修改
  const handleSaveProfile = () => {
    if (changeBindType && !bindCode) {
      triggerToast('⚠️ 请输入改绑验证码');
      return;
    }
    if (!profileForm.email && !profileForm.phone) {
      triggerToast('⚠️ 邮箱或手机号必须至少保留绑定一个！');
      return;
    }

    if (currentUser) {
      setCurrentUser({
        ...currentUser,
        name: profileForm.name || currentUser.name,
        email: profileForm.email,
        phone: profileForm.phone,
        avatar: profileForm.avatar || currentUser.avatar,
      });
    }

    setChangeBindType(null);
    setBindCode('');
    triggerToast('✅ 个人信息更新成功！');
    setShowProfileModal(false);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden text-slate-800 font-sans selection:bg-emerald-200 flex flex-col">
      <DynamicBackground />

      {/* Toast 提示 */}
      <AnimatePresence>
        {showToast.show && (
          <motion.div
            initial={{ opacity: 0, y: -30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30, scale: 0.95 }}
            className="fixed top-8 left-1/2 -translate-x-1/2 z-[100] bg-slate-900/95 text-white px-7 py-3.5 rounded-2xl text-sm font-semibold shadow-2xl flex items-center gap-2.5 border border-emerald-500/40 backdrop-blur-xl"
          >
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{showToast.msg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="w-full px-8 py-6 flex flex-col flex-1 min-h-0">
        {/* Header */}
        <header className="flex items-center justify-between pb-4 border-b border-emerald-900/10 w-full shrink-0">
          <div>
            <h1 className="text-7xl lg:text-8xl font-black tracking-wider bg-gradient-to-r from-emerald-700 via-teal-600 to-emerald-500 bg-clip-text text-transparent leading-tight pb-2 uppercase">
              {currentUser ? 'ISLA  SPACE' : 'WELCOME !'}
            </h1>
          </div>

          <div className="flex items-center mr-8 lg:mr-12 gap-3">
            {currentUser ? (
              <button
                onClick={() => {
                  setProfileForm({ name: currentUser.name, email: currentUser.email, phone: currentUser.phone, avatar: currentUser.avatar });
                  setShowProfileModal(true);
                }}
                className={`flex items-center gap-2.5 px-5 py-2.5 text-sm font-semibold rounded-full transition-all duration-200 shadow-md hover:shadow-lg ${
                  currentUser.role === 'owner'
                    ? 'bg-slate-900 text-emerald-400 hover:bg-slate-800 border border-emerald-500/30'
                    : 'bg-emerald-600 text-white hover:bg-emerald-700'
                }`}
              >
                <img src={currentUser.avatar} alt="avatar" className="w-5 h-5 rounded-full bg-white object-cover" />
                <span>{currentUser.name}</span>
                {currentUser.role === 'owner' && (
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/40">
                    OWNER
                  </span>
                )}
              </button>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-full transition-all duration-200 bg-emerald-100/80 hover:bg-emerald-200/90 text-emerald-900 shadow-sm"
              >
                <LogIn className="w-4 h-4" />
                <span>登录 / 注册</span>
              </button>
            )}
          </div>
        </header>

        {/* 主体区 */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-10 pt-6 w-full min-h-0">
          
          {/* 左侧侧边栏 */}
          <aside className="md:col-span-4 lg:col-span-3 xl:col-span-2 flex flex-col gap-3.5 pt-16 shrink-0">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSelectedEssay(null);
                  }}
                  className={`relative flex items-center gap-4 w-full text-left px-7 py-4.5 rounded-2xl transition-all duration-300 ${
                    isActive
                      ? 'text-emerald-950 font-bold bg-white/90 shadow-xl shadow-emerald-950/5 backdrop-blur-md border border-emerald-200 scale-[1.03]'
                      : 'text-slate-600 hover:text-emerald-800 hover:bg-emerald-50/60'
                  }`}
                >
                  <Icon className={`w-6 h-6 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`} />
                  <span className="text-xl tracking-wide">{item.label}</span>

                  {isActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="absolute right-4 w-3 h-3 rounded-full bg-emerald-500"
                    />
                  )}
                </button>
              );
            })}
          </aside>

          {/* 右侧展示面板 */}
          <main className="md:col-span-8 lg:col-span-9 xl:col-span-10 h-full pb-6 min-h-0">
            <div className="bg-white/70 backdrop-blur-md border border-white/90 rounded-3xl p-10 h-full overflow-y-auto shadow-2xl shadow-emerald-950/5 custom-scrollbar">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab + (selectedEssay ? '-detail' : '')}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                >
                  {/* 板块1: INTRODUCTION */}
                  {activeTab === 'introduction' && (
                    <div className="space-y-8">
                      <div className="flex items-center gap-3">
                        <div className="w-1.5 h-7 bg-emerald-600 rounded-full" />
                        <h2 className="text-2xl font-black tracking-wider text-slate-800 uppercase">INTRODUCTION</h2>
                      </div>

                      {!currentUser && (
                        <div className="p-5 bg-emerald-50/80 border border-emerald-200/80 rounded-2xl text-emerald-900 text-base shadow-sm flex items-center justify-between">
                          <div>💡 所有访客均可自由浏览内容。登录后可进行互动点赞与留言。</div>
                          <button
                            onClick={() => setShowAuthModal(true)}
                            className="px-4 py-1.5 bg-emerald-600 text-white rounded-xl text-xs font-semibold hover:bg-emerald-700 transition-all shrink-0 ml-4"
                          >
                            去登录
                          </button>
                        </div>
                      )}

                      <div className="space-y-6 pt-2 text-slate-600">
                        <p className="leading-relaxed text-base">
                          一个纯粹、安静的个人生活存根。没有广告，没有无止境的推荐，只有以内容为主的记录与点滴想法。
                        </p>
                      </div>
                    </div>
                  )}

                  {/* 板块2: DAILY LIFE */}
                  {activeTab === 'daily' && (
                    <div className="space-y-8">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-1.5 h-7 bg-emerald-600 rounded-full" />
                          <h2 className="text-2xl font-black tracking-wider text-slate-800 uppercase">DAILY LIFE</h2>
                        </div>
                        {currentUser?.role === 'owner' && (
                          <button
                            onClick={() => setActiveUploadModal('daily')}
                            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md"
                          >
                            <Plus className="w-4 h-4" /> 发布动态
                          </button>
                        )}
                      </div>

                      <div className="relative border-l-2 border-emerald-200/80 ml-4 pl-8 space-y-8">
                        {dailies.map((item) => (
                          <div key={item.id} className="relative group">
                            <div className="absolute -left-[41px] top-1.5 w-4 h-4 rounded-full bg-emerald-500 border-4 border-white shadow-sm" />
                            
                            <div className="bg-white/90 border border-emerald-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all">
                              <div className="flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2 mb-3">
                                <div className="flex items-center gap-3">
                                  <span className="flex items-center gap-1 font-mono text-slate-500">
                                    <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                                    {item.date} {item.time}
                                  </span>
                                  {item.location && (
                                    <span className="flex items-center gap-1 text-slate-500 bg-slate-100/80 px-2 py-0.5 rounded-md">
                                      <MapPin className="w-3 h-3 text-emerald-600" /> {item.location}
                                    </span>
                                  )}
                                </div>
                                {item.mood && (
                                  <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-800 rounded-full font-medium">
                                    {item.mood}
                                  </span>
                                )}
                              </div>

                              <p className="text-slate-700 text-base leading-relaxed mb-4">
                                {item.content}
                              </p>

                              {item.images && item.images.length > 0 && (
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
                                  {item.images.map((img, idx) => (
                                    <img
                                      key={idx}
                                      src={img}
                                      alt="daily shot"
                                      onClick={() => setPreviewImageUrl(img)}
                                      className="rounded-xl object-cover h-40 w-full border border-slate-100 hover:scale-[1.02] transition-transform duration-200 cursor-pointer"
                                    />
                                  ))}
                                </div>
                              )}

                              <div className="flex justify-end pt-2 border-t border-slate-100">
                                <button
                                  onClick={() => handleToggleLike(item.id)}
                                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                                    userLikedMap[item.id]
                                      ? 'bg-emerald-500 text-white shadow-sm'
                                      : 'bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700'
                                  }`}
                                >
                                  <ThumbsUp className="w-3.5 h-3.5" />
                                  <span>{likesData[item.id] || 0}</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 板块3: PHOTOGRAPH */}
                  {activeTab === 'photograph' && (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-1.5 h-7 bg-emerald-600 rounded-full" />
                          <h2 className="text-2xl font-black tracking-wider text-slate-800 uppercase">PHOTOGRAPH</h2>
                        </div>
                        {currentUser?.role === 'owner' && (
                          <button
                            onClick={() => setActiveUploadModal('photo')}
                            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md"
                          >
                            <Plus className="w-4 h-4" /> 上传图片
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {photos.map((photo) => (
                          <div
                            key={photo.id}
                            className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300"
                          >
                            <div className="aspect-[4/3] overflow-hidden bg-slate-100 relative group">
                              <img
                                src={photo.url}
                                alt={photo.title || 'photo'}
                                onClick={() => setPreviewImageUrl(photo.url)}
                                className="w-full h-full object-cover cursor-pointer group-hover:scale-105 transition-transform duration-500"
                              />
                            </div>

                            <div className="p-5 space-y-2">
                              {photo.title ? (
                                <h3 className="font-bold text-slate-800 text-lg">{photo.title}</h3>
                              ) : null}
                              {photo.description && (
                                <p className="text-sm text-slate-600 leading-relaxed">{photo.description}</p>
                              )}

                              <div className="flex items-center justify-between pt-3 text-xs text-slate-400 border-t border-slate-100">
                                <div className="flex items-center gap-3">
                                  <span>{photo.date}</span>
                                  {photo.location && (
                                    <span className="flex items-center gap-1 text-slate-500">
                                      <MapPin className="w-3 h-3 text-emerald-600" /> {photo.location}
                                    </span>
                                  )}
                                </div>

                                <button
                                  onClick={() => handleToggleLike(photo.id)}
                                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                                    userLikedMap[photo.id]
                                      ? 'bg-emerald-500 text-white'
                                      : 'bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700'
                                  }`}
                                >
                                  <ThumbsUp className="w-3.5 h-3.5" />
                                  <span>{likesData[photo.id] || 0}</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 板块4: ESSAY */}
                  {activeTab === 'essay' && (
                    <div>
                      {selectedEssay ? (
                        <div className="space-y-6">
                          <button
                            onClick={() => setSelectedEssay(null)}
                            className="text-sm text-emerald-700 font-semibold hover:underline flex items-center gap-1"
                          >
                            ← 返回随笔列表
                          </button>

                          <div>
                            {selectedEssay.title ? (
                              <h2 className="text-3xl font-extrabold text-slate-800">{selectedEssay.title}</h2>
                            ) : null}
                            <div className="flex items-center justify-between text-xs text-slate-400 mt-2 pb-4 border-b border-slate-200/60">
                              <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> 发布于 {selectedEssay.date}</span>
                              <button
                                onClick={() => handleToggleLike(selectedEssay.id)}
                                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                                  userLikedMap[selectedEssay.id]
                                    ? 'bg-emerald-500 text-white'
                                    : 'bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700'
                                }`}
                              >
                                <ThumbsUp className="w-3.5 h-3.5" />
                                <span>{likesData[selectedEssay.id] || 0}</span>
                              </button>
                            </div>
                          </div>

                          <div className="prose prose-emerald text-slate-700 leading-relaxed space-y-4 whitespace-pre-line text-base">
                            {selectedEssay.content}
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-6">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-1.5 h-7 bg-emerald-600 rounded-full" />
                              <h2 className="text-2xl font-black tracking-wider text-slate-800 uppercase">ESSAY</h2>
                            </div>
                            {currentUser?.role === 'owner' && (
                              <button
                                onClick={() => setActiveUploadModal('essay')}
                                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md"
                              >
                                <Plus className="w-4 h-4" /> 撰写随笔
                              </button>
                            )}
                          </div>

                          <div className="space-y-4">
                            {essays.map((essay) => (
                              <div
                                key={essay.id}
                                className="group p-6 bg-white/90 border border-slate-100 hover:border-emerald-200 rounded-2xl shadow-sm transition-all duration-200"
                              >
                                <div
                                  onClick={() => setSelectedEssay(essay)}
                                  className="cursor-pointer space-y-2"
                                >
                                  {essay.title ? (
                                    <h3 className="text-xl font-bold text-slate-800 group-hover:text-emerald-700 transition-colors">
                                      {essay.title}
                                    </h3>
                                  ) : null}

                                  <p className="text-slate-600 text-sm leading-relaxed line-clamp-3">
                                    {essay.content}
                                  </p>
                                </div>

                                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                                  <span>发布时间：{essay.date}</span>

                                  <div className="flex items-center gap-4">
                                    <span
                                      onClick={() => setSelectedEssay(essay)}
                                      className="font-bold text-emerald-600 hover:underline flex items-center gap-1 cursor-pointer"
                                    >
                                      阅读全文 <ArrowRight className="w-3.5 h-3.5" />
                                    </span>

                                    <button
                                      onClick={() => handleToggleLike(essay.id)}
                                      className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                                        userLikedMap[essay.id]
                                          ? 'bg-emerald-500 text-white'
                                          : 'bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700'
                                      }`}
                                    >
                                      <ThumbsUp className="w-3.5 h-3.5" />
                                      <span>{likesData[essay.id] || 0}</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 板块5: GUESTBOOK */}
                  {activeTab === 'guestbook' && (
                    <div className="space-y-8">
                      <div className="flex items-center gap-3">
                        <div className="w-1.5 h-7 bg-emerald-600 rounded-full" />
                        <h2 className="text-2xl font-black tracking-wider text-slate-800 uppercase">GUESTBOOK</h2>
                      </div>

                      <div className="p-6 bg-slate-50/90 rounded-2xl border border-slate-200/80 shadow-inner">
                        <textarea
                          placeholder={currentUser ? "说点什么吧..." : "登录后即可发表留言..."}
                          disabled={!currentUser}
                          className="w-full bg-transparent resize-none outline-none text-base text-slate-700 placeholder:text-slate-400"
                          rows={3}
                        />
                        <div className="flex justify-between items-center pt-3 border-t border-slate-200/60">
                          <span className="text-xs text-slate-400">
                            {currentUser ? "尊重交流，保持友好" : "需要登录后才能发送留言"}
                          </span>
                          <button
                            onClick={() => {
                              if (!currentUser) {
                                triggerToast('请先登录后再留言哦！');
                                setShowAuthModal(true);
                              }
                            }}
                            className={`flex items-center gap-1.5 px-5 py-2 text-sm font-semibold rounded-xl transition-all ${
                              currentUser
                                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                : 'bg-slate-300 text-white cursor-pointer'
                            }`}
                          >
                            <Send className="w-3.5 h-3.5" /> 发送留言
                          </button>
                        </div>
                      </div>

                      <div className="space-y-4">
                        {GUESTBOOK_MESSAGES.map((msg) => (
                          <div key={msg.id} className="p-5 bg-white/90 border border-slate-100 rounded-2xl shadow-sm flex gap-4">
                            <img
                              src={msg.avatar}
                              alt={msg.author}
                              className="w-10 h-10 rounded-full bg-emerald-100 shrink-0 border border-emerald-200"
                            />
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <h4 className="font-bold text-slate-800 text-sm">{msg.author}</h4>
                                <span className="text-xs text-slate-400">{msg.date}</span>
                              </div>
                              <p className="text-slate-600 text-sm mt-1.5 leading-relaxed">
                                {msg.content}
                              </p>
                              <div className="mt-3 flex items-center justify-end">
                                <button
                                  onClick={() => handleToggleLike(msg.id)}
                                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                                    userLikedMap[msg.id]
                                      ? 'bg-emerald-500 text-white'
                                      : 'bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700'
                                  }`}
                                >
                                  <ThumbsUp className="w-3.5 h-3.5" />
                                  <span>{likesData[msg.id] || 0}</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 板块6: ABOUT ISLA */}
                  {activeTab === 'about' && (
                    <div className="space-y-8">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-1.5 h-7 bg-emerald-600 rounded-full" />
                          <h2 className="text-2xl font-black tracking-wider text-slate-800 uppercase">ABOUT ISLA</h2>
                        </div>

                        {currentUser?.role === 'owner' && (
                          <button
                            onClick={() => setIsEditingAbout(!isEditingAbout)}
                            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all shadow-sm ${
                              isEditingAbout
                                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                : 'bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800'
                            }`}
                          >
                            {isEditingAbout ? (
                              <>
                                <Check className="w-4 h-4" /> 完成编辑
                              </>
                            ) : (
                              <>
                                <Edit3 className="w-4 h-4" /> 编辑主页资料
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                        
                        <div className="lg:col-span-4 bg-white/90 border border-emerald-100 rounded-3xl p-8 flex flex-col justify-between items-center text-center shadow-sm h-full">
                          <div className="flex flex-col items-center w-full my-auto space-y-4">
                            <img
                              src={aboutData.avatar}
                              alt={aboutData.name}
                              className="w-32 h-32 rounded-full bg-emerald-100 border-4 border-white shadow-md object-cover"
                            />

                            {isEditingAbout ? (
                              <div className="w-full space-y-3 pt-2">
                                <input
                                  type="text"
                                  value={aboutData.avatar}
                                  onChange={(e) => setAboutData({ ...aboutData, avatar: e.target.value })}
                                  className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                                  placeholder="头像图片 URL"
                                />
                                <input
                                  type="text"
                                  value={aboutData.name}
                                  onChange={(e) => setAboutData({ ...aboutData, name: e.target.value })}
                                  className="w-full text-lg font-extrabold text-center text-slate-800 p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                                  placeholder="姓名"
                                />
                              </div>
                            ) : (
                              <div>
                                <h3 className="text-2xl font-black text-slate-800">{aboutData.name}</h3>
                                <p className="text-xs text-emerald-700 font-medium mt-1 uppercase tracking-widest">OWNER & CREATOR</p>
                              </div>
                            )}
                          </div>

                          <div className="pt-6 border-t border-slate-100 w-full my-auto">
                            {isEditingAbout ? (
                              <textarea
                                value={aboutData.motto}
                                onChange={(e) => setAboutData({ ...aboutData, motto: e.target.value })}
                                rows={3}
                                className="w-full text-xs text-slate-600 p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                                placeholder="座右铭"
                              />
                            ) : (
                              <p className="text-sm italic text-slate-600 leading-relaxed font-serif">
                                {aboutData.motto}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="lg:col-span-8 flex flex-col justify-between space-y-4 h-full">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="p-5 bg-white/90 border border-slate-100 rounded-2xl shadow-sm">
                              <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-700 uppercase tracking-wider mb-2">
                                <Gift className="w-4 h-4 text-emerald-600" /> BIRTHDAY
                              </div>
                              {isEditingAbout ? (
                                <input
                                  type="text"
                                  value={aboutData.birthday}
                                  onChange={(e) => setAboutData({ ...aboutData, birthday: e.target.value })}
                                  className="w-full text-sm p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                                />
                              ) : (
                                <p className="text-base font-bold text-slate-800">{aboutData.birthday}</p>
                              )}
                            </div>

                            <div className="p-5 bg-white/90 border border-slate-100 rounded-2xl shadow-sm">
                              <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-700 uppercase tracking-wider mb-2">
                                <Compass className="w-4 h-4 text-emerald-600" /> CONSTELLATION
                              </div>
                              {isEditingAbout ? (
                                <input
                                  type="text"
                                  value={aboutData.constellation}
                                  onChange={(e) => setAboutData({ ...aboutData, constellation: e.target.value })}
                                  className="w-full text-sm p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                                />
                              ) : (
                                <p className="text-base font-bold text-slate-800">{aboutData.constellation}</p>
                              )}
                            </div>
                          </div>

                          <div className="p-5 bg-white/90 border border-slate-100 rounded-2xl shadow-sm">
                            <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-700 uppercase tracking-wider mb-2">
                              <Flame className="w-4 h-4 text-emerald-600" /> INTERESTS
                            </div>
                            {isEditingAbout ? (
                              <input
                                type="text"
                                value={aboutData.interests}
                                onChange={(e) => setAboutData({ ...aboutData, interests: e.target.value })}
                                className="w-full text-sm p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                              />
                            ) : (
                              <p className="text-slate-700 text-sm leading-relaxed font-medium">{aboutData.interests}</p>
                            )}
                          </div>

                          <div className="p-5 bg-white/90 border border-slate-100 rounded-2xl shadow-sm">
                            <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-700 uppercase tracking-wider mb-2">
                              <Wand2 className="w-4 h-4 text-emerald-600" /> DREAM
                            </div>
                            {isEditingAbout ? (
                              <textarea
                                value={aboutData.wishes}
                                onChange={(e) => setAboutData({ ...aboutData, wishes: e.target.value })}
                                rows={2}
                                className="w-full text-sm p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                              />
                            ) : (
                              <p className="text-slate-700 text-sm leading-relaxed">{aboutData.wishes}</p>
                            )}
                          </div>

                          <div className="p-6 bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent border border-emerald-200/80 rounded-2xl shadow-sm">
                            <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-800 uppercase tracking-wider mb-2">
                              <MessageCircle className="w-4 h-4 text-emerald-600" /> TO YOU
                            </div>
                            {isEditingAbout ? (
                              <textarea
                                value={aboutData.messageToVisitors}
                                onChange={(e) => setAboutData({ ...aboutData, messageToVisitors: e.target.value })}
                                rows={3}
                                className="w-full text-sm p-2 bg-white border border-slate-200 rounded-lg outline-none"
                              />
                            ) : (
                              <p className="text-slate-700 text-sm leading-relaxed font-medium">{aboutData.messageToVisitors}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                </motion.div>
              </AnimatePresence>
            </div>
          </main>

        </div>
      </div>

      {/* 🔐 登录/注册 Modal */}
      <AnimatePresence>
        {showAuthModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowAuthModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white/95 rounded-3xl p-8 w-full max-w-md shadow-2xl border border-white relative max-h-[90vh] overflow-y-auto custom-scrollbar"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setShowAuthModal(false)}
                className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-1 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="text-center mb-6">
                <h3 className="text-2xl font-black text-slate-800 tracking-wider uppercase">
                  WELCOME TO ISLA SPACE
                </h3>
                <p className="text-xs text-slate-500 mt-1">登录或注册账号体验更多功能</p>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-6 p-1 bg-slate-100 rounded-2xl">
                <button
                  onClick={() => setAuthTab('login')}
                  className={`py-2 text-xs font-bold rounded-xl transition-all ${
                    authTab === 'login' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  账号登录
                </button>
                <button
                  onClick={() => setAuthTab('register')}
                  className={`py-2 text-xs font-bold rounded-xl transition-all ${
                    authTab === 'register' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  新用户注册
                </button>
              </div>

              {authTab === 'login' ? (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-1">
                      手机号 / 邮箱
                    </label>
                    <input
                      type="text"
                      value={loginForm.account}
                      onChange={(e) => setLoginForm({ ...loginForm, account: e.target.value })}
                      placeholder="请输入绑定的手机号或邮箱"
                      className="w-full text-sm px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-1">密码</label>
                    <input
                      type="password"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      placeholder="••••••••"
                      className="w-full text-sm px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold shadow-md transition-all mt-2"
                  >
                    立即登录
                  </button>

                  <div className="p-3 bg-slate-50 rounded-xl text-[11px] text-slate-500 border border-slate-100 leading-relaxed">
                    💡 提示：如需测试 OWNER 账号，输入预设邮箱 <code className="text-emerald-700 font-bold">isla@example.com</code> 或手机号 <code className="text-emerald-700 font-bold">13800000000</code> 即可自动识别为 OWNER ISLA。
                  </div>
                </form>
              ) : (
                <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                  <div className="flex gap-4 text-xs font-semibold text-slate-600 pb-1">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="regType"
                        checked={regForm.registerType === 'phone'}
                        onChange={() => setRegForm({ ...regForm, registerType: 'phone', account: '' })}
                        className="accent-emerald-600"
                      />
                      手机号注册
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="regType"
                        checked={regForm.registerType === 'email'}
                        onChange={() => setRegForm({ ...regForm, registerType: 'email', account: '' })}
                        className="accent-emerald-600"
                      />
                      邮箱注册
                    </label>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-1">
                      {regForm.registerType === 'phone' ? '手机号' : '邮箱地址'}
                    </label>
                    <input
                      type={regForm.registerType === 'phone' ? 'tel' : 'email'}
                      value={regForm.account}
                      onChange={(e) => setRegForm({ ...regForm, account: e.target.value })}
                      placeholder={regForm.registerType === 'phone' ? '请输入手机号' : '请输入邮箱地址'}
                      className="w-full text-sm px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-1">验证码</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={regForm.code}
                        onChange={(e) => setRegForm({ ...regForm, code: e.target.value })}
                        placeholder="验证码"
                        className="flex-1 text-sm px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={handleSendCode}
                        disabled={countdown > 0}
                        className={`px-4 text-xs font-bold rounded-xl shrink-0 transition-all ${
                          countdown > 0
                            ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        }`}
                      >
                        {countdown > 0 ? `${countdown}s 后重发` : '获取验证码'}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-1">
                      用户名
                    </label>
                    <input
                      type="text"
                      value={regForm.username}
                      onChange={(e) => setRegForm({ ...regForm, username: e.target.value })}
                      placeholder="设置个性昵称"
                      className="w-full text-sm px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-1">设置密码</label>
                    <input
                      type="password"
                      value={regForm.password}
                      onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                      placeholder="请输入密码"
                      className="w-full text-sm px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-1">确认密码</label>
                    <input
                      type="password"
                      value={regForm.confirmPassword}
                      onChange={(e) => setRegForm({ ...regForm, confirmPassword: e.target.value })}
                      placeholder="请再次输入密码确认"
                      className="w-full text-sm px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-emerald-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold shadow-md transition-all mt-2"
                  >
                    完成注册并登录
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 👤 个人中心 Modal */}
      <AnimatePresence>
        {showProfileModal && currentUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setShowProfileModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-8 w-full max-w-lg shadow-2xl border border-slate-100 relative max-h-[90vh] overflow-y-auto custom-scrollbar"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setShowProfileModal(false)}
                className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-1 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 pb-6 border-b border-slate-100 mb-6">
                <Settings className="w-6 h-6 text-emerald-600" />
                <h3 className="text-2xl font-black text-slate-800">个人中心</h3>
              </div>

              <div className="space-y-6">
                {/* 头像展示 & 点击更换 */}
                <div className="flex items-center gap-4 p-4 bg-emerald-50/60 border border-emerald-100 rounded-2xl">
                  <div
                    className="relative group cursor-pointer shrink-0"
                    onClick={() => avatarFileInputRef.current?.click()}
                  >
                    <img
                      src={profileForm.avatar || currentUser.avatar}
                      alt="avatar"
                      className="w-16 h-16 rounded-full bg-white border-2 border-emerald-500 shadow-sm object-cover group-hover:opacity-80 transition-opacity"
                    />
                    <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Camera className="w-5 h-5 text-white" />
                    </div>
                  </div>
                  <input
                    type="file"
                    ref={avatarFileInputRef}
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileChange(e, (url) => setProfileForm({ ...profileForm, avatar: url }))}
                  />

                  <div className="flex-1 flex items-center justify-between min-w-0">
                    <div>
                      <h4 className="font-extrabold text-slate-800 text-lg leading-tight">{currentUser.name}</h4>
                      <span className="text-xs bg-emerald-600 text-white px-3 py-0.5 rounded-full font-bold inline-block mt-1">
                        {currentUser.role === 'owner' ? '👑 OWNER' : '🌿 注册访客'}
                      </span>
                    </div>

                    <button
                      onClick={() => avatarFileInputRef.current?.click()}
                      className="flex items-center h-full px-3 py-1.5 text-xs text-emerald-700 font-bold hover:bg-emerald-100/60 rounded-lg transition-colors border border-emerald-200/60 shrink-0"
                    >
                      更换头像
                    </button>
                  </div>
                </div>

                {/* 修改姓名 */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">自定义昵称 / 姓名</label>
                  <input
                    type="text"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="w-full text-sm px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-emerald-500"
                  />
                </div>

                {/* 绑定手机号 / 邮箱 */}
                <div className="space-y-4 pt-2">
                  <label className="text-xs font-bold text-slate-700 block border-b border-slate-100 pb-2">
                    账号绑定关系信息
                  </label>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs text-slate-600 flex items-center gap-1 font-semibold">
                        <Mail className="w-3.5 h-3.5 text-emerald-600" /> 绑定邮箱
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setChangeBindType('email');
                          setBindCode('');
                        }}
                        className="text-xs text-emerald-600 font-bold hover:underline"
                      >
                        {profileForm.email ? '修改绑定' : '+ 绑定邮箱'}
                      </button>
                    </div>
                    <input
                      type="email"
                      value={profileForm.email}
                      disabled={changeBindType !== 'email'}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      placeholder="未绑定邮箱"
                      className={`w-full text-sm px-4 py-2.5 rounded-xl outline-none border ${
                        changeBindType === 'email'
                          ? 'bg-white border-emerald-500 shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-500'
                      }`}
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs text-slate-600 flex items-center gap-1 font-semibold">
                        <Phone className="w-3.5 h-3.5 text-emerald-600" /> 绑定手机号
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setChangeBindType('phone');
                          setBindCode('');
                        }}
                        className="text-xs text-emerald-600 font-bold hover:underline"
                      >
                        {profileForm.phone ? '修改绑定' : '+ 绑定手机号'}
                      </button>
                    </div>
                    <input
                      type="text"
                      value={profileForm.phone}
                      disabled={changeBindType !== 'phone'}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      placeholder="未绑定手机号"
                      className={`w-full text-sm px-4 py-2.5 rounded-xl outline-none border ${
                        changeBindType === 'phone'
                          ? 'bg-white border-emerald-500 shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-500'
                      }`}
                    />
                  </div>

                  {changeBindType && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="p-4 bg-amber-50/80 border border-amber-200 rounded-2xl space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="text-xs text-amber-900 font-bold">
                          修改{changeBindType === 'email' ? '邮箱' : '手机号'}验证码：
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setChangeBindType(null);
                            setBindCode('');
                          }}
                          className="text-xs text-slate-500 hover:text-slate-800 underline"
                        >
                          取消修改
                        </button>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={bindCode}
                          onChange={(e) => setBindCode(e.target.value)}
                          placeholder="请输入验证码"
                          className="flex-1 text-sm px-3 py-2 bg-white border border-amber-300 rounded-xl outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleSendBindCode(changeBindType)}
                          disabled={bindCountdown > 0}
                          className="px-3 py-2 text-xs font-bold bg-amber-600 text-white hover:bg-amber-700 rounded-xl shrink-0"
                        >
                          {bindCountdown > 0 ? `${bindCountdown}s` : '获取验证码'}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </div>

                <div className="flex gap-3 pt-4 border-t border-slate-100">
                  <button
                    onClick={handleSaveProfile}
                    className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm transition-all shadow-md"
                  >
                    保存修改
                  </button>
                  <button
                    onClick={() => {
                      setCurrentUser(null);
                      setShowProfileModal(false);
                      triggerToast('已退出登录');
                    }}
                    className="px-5 py-3 bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-xl text-sm transition-colors flex items-center gap-1.5"
                  >
                    <LogOut className="w-4 h-4" /> 退出登录
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 🚀 新增/发布内容 Modal */}
      <AnimatePresence>
        {activeUploadModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setActiveUploadModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-10 w-full max-w-2xl shadow-2xl border border-slate-100 relative max-h-[88vh] overflow-y-auto custom-scrollbar"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setActiveUploadModal(null)}
                className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 p-1.5 rounded-full"
              >
                <X className="w-6 h-6" />
              </button>

              {/* 1. 发布 Daily */}
              {activeUploadModal === 'daily' && (
                <form onSubmit={handleAddDaily} className="space-y-5">
                  <h3 className="text-2xl font-black text-slate-800 border-b border-slate-100 pb-3">发布新动态</h3>
                  <div>
                    <label className="text-xs font-bold text-slate-600 block mb-1">动态内容</label>
                    <textarea
                      rows={4}
                      value={newDaily.content}
                      onChange={(e) => setNewDaily({ ...newDaily, content: e.target.value })}
                      placeholder="分享此刻的生活想法..."
                      className="w-full text-sm p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-600 block mb-1">动态配图</label>
                    <input
                      type="file"
                      ref={dailyFileInputRef}
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileChange(e, (url) => setNewDaily({ ...newDaily, image: url }))}
                    />
                    <div
                      onClick={() => dailyFileInputRef.current?.click()}
                      className="border-2 border-dashed border-slate-200 hover:border-emerald-500 bg-slate-50 hover:bg-emerald-50/30 rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2"
                    >
                      {newDaily.image ? (
                        <div className="relative w-full h-40 group">
                          <img src={newDaily.image} alt="preview" className="w-full h-full object-cover rounded-xl" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center text-white text-xs font-bold">
                            点击更换本地图片
                          </div>
                        </div>
                      ) : (
                        <>
                          <Upload className="w-8 h-8 text-slate-400" />
                          <span className="text-xs font-semibold text-slate-600">点击此处选择本地图片上传</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-600 block mb-1">心情 / 标签</label>
                      <input
                        type="text"
                        value={newDaily.mood}
                        onChange={(e) => setNewDaily({ ...newDaily, mood: e.target.value })}
                        className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600 block mb-1">地点</label>
                      <input
                        type="text"
                        value={newDaily.location}
                        onChange={(e) => setNewDaily({ ...newDaily, location: e.target.value })}
                        className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold transition-all shadow-md mt-2"
                  >
                    立即发布
                  </button>
                </form>
              )}

              {/* 2. 上传 Photo */}
              {activeUploadModal === 'photo' && (
                <form onSubmit={handleAddPhoto} className="space-y-5">
                  <h3 className="text-2xl font-black text-slate-800 border-b border-slate-100 pb-3">上传图片</h3>
                  
                  <div>
                    <label className="text-xs font-bold text-slate-600 block mb-1">选择照片</label>
                    <input
                      type="file"
                      ref={photoFileInputRef}
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileChange(e, (url) => setNewPhoto({ ...newPhoto, url }))}
                    />
                    <div
                      onClick={() => photoFileInputRef.current?.click()}
                      className="border-2 border-dashed border-slate-200 hover:border-emerald-500 bg-slate-50 hover:bg-emerald-50/30 rounded-2xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2"
                    >
                      {newPhoto.url ? (
                        <div className="relative w-full h-52 group">
                          <img src={newPhoto.url} alt="preview" className="w-full h-full object-cover rounded-xl" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center text-white text-xs font-bold">
                            点击更换本地图片
                          </div>
                        </div>
                      ) : (
                        <>
                          <ImageIcon className="w-10 h-10 text-slate-400" />
                          <span className="text-sm font-semibold text-slate-600">点击此处选择本地图片上传</span>
                          <span className="text-[11px] text-slate-400">支持 JPG, PNG, WEBP 格式图片</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-600 block mb-1">照片标题</label>
                      <input
                        type="text"
                        value={newPhoto.title}
                        onChange={(e) => setNewPhoto({ ...newPhoto, title: e.target.value })}
                        className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600 block mb-1">拍摄地点</label>
                      <input
                        type="text"
                        value={newPhoto.location}
                        onChange={(e) => setNewPhoto({ ...newPhoto, location: e.target.value })}
                        className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-600 block mb-1">照片描述 / 故事</label>
                    <textarea
                      rows={3}
                      value={newPhoto.description}
                      onChange={(e) => setNewPhoto({ ...newPhoto, description: e.target.value })}
                      className="w-full text-sm p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold transition-all shadow-md mt-2"
                  >
                    确认上传
                  </button>
                </form>
              )}

              {/* 3. 撰写 Essay */}
              {activeUploadModal === 'essay' && (
                <form onSubmit={handleAddEssay} className="space-y-5">
                  <h3 className="text-2xl font-black text-slate-800 border-b border-slate-100 pb-3">撰写随笔</h3>
                  <div>
                    <label className="text-xs font-bold text-slate-600 block mb-1">文章标题</label>
                    <input
                      type="text"
                      value={newEssay.title}
                      onChange={(e) => setNewEssay({ ...newEssay, title: e.target.value })}
                      className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-600 block mb-1">随笔正文</label>
                    <textarea
                      rows={8}
                      value={newEssay.content}
                      onChange={(e) => setNewEssay({ ...newEssay, content: e.target.value })}
                      className="w-full text-sm p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-emerald-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold transition-all shadow-md mt-2"
                  >
                    发布随笔
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox 大图预览 */}
      <AnimatePresence>
        {previewImageUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-6 cursor-pointer"
            onClick={() => setPreviewImageUrl(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-5xl max-h-[85vh] rounded-2xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setPreviewImageUrl(null)}
                className="absolute top-4 right-4 z-10 p-2 bg-slate-900/60 hover:bg-slate-900 text-white rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <img
                src={previewImageUrl}
                alt="preview"
                className="max-w-full max-h-[85vh] object-contain rounded-2xl"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="relative z-10 shrink-0 border-t border-emerald-900/10 bg-white/45 px-4 py-2 backdrop-blur-md">
        <a
          href="https://beian.mps.gov.cn/#/query/webSearch?code=51160202511990"
          rel="noreferrer"
          target="_blank"
          className="mx-auto flex w-fit items-center gap-1.5 text-xs text-slate-500 transition-colors hover:text-emerald-700"
        >
          <Image src="/gongan.png" alt="公安备案图标" width={20} height={20} />
          <span>川公网安备51160202511990号</span>
        </a>
      </footer>
    </div>
  );
}
