'use client';

import { motion } from 'framer-motion';

export default function DynamicBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-emerald-50/30">
      {/* 浅绿柔和渐变光斑 1 */}
      <motion.div
        animate={{
          x: [0, 80, 0],
          y: [0, 50, 0],
          scale: [1, 1.2, 1],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute -top-20 -left-20 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-emerald-200/40 to-teal-100/30 blur-3xl opacity-70 pointer-events-none"
      />

      {/* 浅绿柔和渐变光斑 2 */}
      <motion.div
        animate={{
          x: [0, -60, 0],
          y: [0, 80, 0],
          scale: [1, 1.1, 1],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute top-1/3 -right-20 w-[600px] h-[600px] rounded-full bg-gradient-to-tl from-emerald-300/30 to-green-100/40 blur-3xl opacity-60 pointer-events-none"
      />

      {/* 极简微粒网格点状纹理 */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none" 
        style={{
          backgroundImage: `radial-gradient(#059669 1px, transparent 1px)`,
          backgroundSize: '24px 24px'
        }}
      />
    </div>
  );
}