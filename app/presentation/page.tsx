"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useDragControls } from 'framer-motion';
import { ChevronLeft, ChevronRight, Home, Zap, Shield, Target, Rocket, Cpu } from 'lucide-react';
import Link from 'next/link';

const slides = [
  // SLIDE 1: AGENDA
  {
    title: "Agenda",
    content: (
      <div className="space-y-6 md:space-y-10 text-xl md:text-3xl font-bold tracking-tight">
        <div className="flex flex-col border-l-4 border-primary pl-4 md:pl-8 py-2 bg-white/5">
          <span className="text-primary">The SECURE MetaWork Story</span>
          <span className="text-sm md:text-xl font-mono text-muted-foreground mt-1">Adam-Paul Smolak - CEO</span>
        </div>
        <div className="flex flex-col border-l-4 border-blue-500 pl-4 md:pl-8 py-2">
          <span>Income-generating assets, at no cost</span>
          <span className="text-sm md:text-xl font-mono text-muted-foreground mt-1">Scott Holbrook - COO</span>
        </div>
        <div className="flex flex-col border-l-4 border-green-500 pl-4 md:pl-8 py-2">
          <span>Live Demonstration - Design & List</span>
          <span className="text-sm md:text-xl font-mono text-muted-foreground mt-1">Scott Holbrook - COO</span>
        </div>
        <div className="flex flex-col border-l-4 border-purple-500 pl-4 md:pl-8 py-2">
          <span>Creating your blockchain wallet</span>
          <span className="text-sm md:text-xl font-mono text-muted-foreground mt-1">Zak Yim - Director of Combat Sports</span>
        </div>
      </div>
    )
  },
  // SLIDE 2: ADAM-PAUL SMOLAK
  {
    title: "Adam-Paul",
    subtitle: "Founder of 20+ companies",
    content: (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 text-lg md:text-2xl leading-relaxed">
        <div className="bg-white/5 p-6 md:p-8 rounded-3xl border border-white/10">
          <h3 className="text-primary font-black uppercase text-[10px] mb-4 tracking-widest flex items-center gap-2">
            <Target size={14} /> Enterprise History
          </h3>
          <ul className="space-y-2 opacity-90 text-sm md:text-xl">
            <li>• 4 Factories & 3 Consulting Firms</li>
            <li>• Education Corp & University Institute</li>
            <li>• Nightclub & Restaurant</li>
          </ul>
        </div>
        <div className="space-y-4 md:space-y-8">
          <div className="p-4 md:p-6 border-b border-white/10">
            <h3 className="font-bold text-blue-500 uppercase tracking-widest text-[10px] mb-2">Gov Consulting</h3>
            <p className="font-medium text-white text-sm md:text-lg">Haiti, Mexico, China</p>
          </div>
          <div className="p-4 md:p-6 border-b border-white/10">
            <h3 className="font-bold text-blue-500 uppercase tracking-widest text-[10px] mb-2">Education</h3>
            <p className="font-medium text-sm md:text-lg">President of EI Institute</p>
          </div>
        </div>
      </div>
    )
  },
  // SLIDE 3: OUR INVENTIONS
  {
    title: "Inventions",
    subtitle: "Hardware innovation",
    content: (
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6">
        {[
          { name: "AnyStrike", icon: <Zap size={16} /> },
          { name: "SuperRatchet", icon: <Cpu size={16} /> },
          { name: "Cut-proof", icon: <Shield size={16} /> },
          { name: "Anymount", icon: <Target size={16} /> },
          { name: "Shoe Tattoo", icon: <Zap size={16} /> },
          { name: "Magnetic", icon: <Shield size={16} /> }
        ].map((item) => (
          <div key={item.name} className="aspect-square md:aspect-video bg-neutral-900 border border-white/10 rounded-xl flex flex-col items-center justify-center p-2 text-center">
            <div className="text-primary mb-2">{item.icon}</div>
            <span className="font-black text-[10px] md:text-xl tracking-tighter uppercase italic">{item.name}</span>
          </div>
        ))}
      </div>
    )
  },
  // SLIDE 4: FOUNDING METAWORK
  {
    title: "Platform",
    content: (
      <div className="space-y-8 md:space-y-12">
        <div className="grid grid-cols-3 gap-2 font-mono">
          {["1. SETUP", "2. PLAN", "3. EXEC"].map(step => (
            <div key={step} className="p-4 md:p-10 bg-primary text-black flex items-center justify-center text-xs md:text-4xl font-black italic md:skew-x-[-12deg]">
              {step}
            </div>
          ))}
        </div>
        <div className="space-y-4 text-sm md:text-3xl font-bold tracking-tight">
          <p className="flex gap-4 items-center"><Rocket className="text-primary shrink-0" /> Low-cost entry</p>
          <p className="flex gap-4 items-center"><Shield className="text-primary shrink-0" /> Management tools</p>
          <p className="flex gap-4 items-center"><Cpu className="text-primary shrink-0" /> Global Investment</p>
        </div>
      </div>
    )
  },
  // SLIDE 5: HOW YOU MAKE MONEY
  {
    title: "Earnings",
    subtitle: "Design Platform",
    content: (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-16">
        <div className="space-y-4">
          <h3 className="text-3xl md:text-6xl font-black text-blue-500 italic uppercase">Standard</h3>
          <div className="flex flex-wrap gap-2">
            {["Shirts", "Pillows", "Backpacks", "Wallpaper"].map(i => (
              <span key={i} className="px-3 py-1 bg-white/5 border-l-2 border-blue-500 text-xs md:text-xl">{i}</span>
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <h3 className="text-3xl md:text-6xl font-black text-green-500 italic uppercase">3D Printed</h3>
          <ul className="space-y-2 text-xs md:text-xl">
            <li className="p-2 bg-white/5 border-l-2 border-green-500 font-bold">Statues & Figurines</li>
            <li className="p-2 bg-white/5 border-l-2 border-green-500 font-bold">Functional Clocks</li>
          </ul>
        </div>
      </div>
    )
  },
  // SLIDE 6: YOUR AISLE
  {
    title: "The Aisle",
    subtitle: "Your Business Keystone",
    content: (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 items-center">
        <div className="space-y-3">
          {[
            "Sales page for your IP",
            "Set your own price",
            "Automated fulfillment",
            "Social media ready"
          ].map((text, idx) => (
            <div key={idx} className="flex gap-4 items-center p-3 bg-neutral-900 border border-white/5 rounded-xl">
              <div className="text-xl font-black text-primary italic opacity-20">0{idx+1}</div>
              <p className="text-xs md:text-xl font-bold leading-tight">{text}</p>
            </div>
          ))}
        </div>
        <div className="hidden md:block aspect-square bg-black border border-white/20 rounded-[32px] overflow-hidden" />
      </div>
    )
  },
  // SLIDE 7: THE FLOW
  {
    title: "The Flow",
    subtitle: "Seamless automated infrastructure",
    content: (
      <div className="h-[200px] md:h-[400px] w-full border-2 border-dashed border-white/10 rounded-3xl flex items-center justify-center">
        <div className="flex gap-4 md:gap-8 items-center text-center scale-75 md:scale-100">
          <div className="space-y-2">
            <div className="w-16 h-16 md:w-24 md:h-24 rounded-full bg-white/5 border border-primary flex items-center justify-center mx-auto"><Target size={24} className="text-primary" /></div>
            <p className="font-mono text-[10px] font-bold">DESIGN</p>
          </div>
          <div className="w-12 h-16 md:w-24 md:h-24 rounded-full bg-white/5 border border-blue-500 flex items-center justify-center mx-auto"><Shield size={24} className="text-blue-500" /></div>
          <div className="w-12 h-16 md:w-24 md:h-24 rounded-full bg-white/5 border border-green-500 flex items-center justify-center mx-auto"><Rocket size={24} className="text-green-500" /></div>
        </div>
      </div>
    )
  },
  // SLIDE 8: CREATE YOUR WALLET
  {
    title: "Wallet",
    subtitle: "Blockchain integration",
    content: (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-12">
        <div className="space-y-3">
          <div className="p-4 bg-white/5 rounded-2xl border border-primary/20">
            <ul className="space-y-2 font-bold text-sm md:text-2xl italic tracking-tighter">
              <li>1. Download Pera Wallet</li>
              <li>2. Create New Wallet</li>
              <li>3. Name Your Wallet</li>
            </ul>
          </div>
        </div>
        <div className="space-y-4">
          <h3 className="font-black text-xs md:text-xl uppercase tracking-[0.3em] text-muted-foreground border-b border-white/10 pb-2 flex items-center gap-3">
             <Shield className="text-red-500" size={16} /> Security
          </h3>
          <ul className="space-y-2 text-xs md:text-2xl font-medium opacity-80">
            <li>• Select ‘More’</li>
            <li>• Select ‘View root wallet’</li>
            <li>• Acknowledge warnings</li>
          </ul>
        </div>
      </div>
    )
  }
];

export default function UnabridgedPresentation() {
  const [current, setCurrent] = useState(0);

  const next = () => current < slides.length - 1 && setCurrent(current + 1);
  const prev = () => current > 0 && setCurrent(current - 1);

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [current]);

  return (
    <div className="fixed inset-0 bg-neutral-950 text-white overflow-hidden selection:bg-primary touch-none">
      
      {/* BACKGROUND EFFECTS */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[80%] h-[80%] bg-blue-600/10 rounded-full blur-[100px] md:blur-[140px] animate-mesh" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-primary/10 rounded-full blur-[100px] md:blur-[140px] animate-mesh [animation-delay:4s]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:24px_24px] md:bg-[size:32px_32px]" />
      </div>

      <div className="relative z-10 flex flex-col h-full">
        <header className="p-4 md:p-10 flex justify-end items-center">
          <Link href="/dashboard" className="px-4 py-2 border border-white/10 rounded-full text-[8px] md:text-[10px] font-bold tracking-[0.3em] uppercase hover:bg-white hover:text-black transition-all">
            Exit
          </Link>
        </header>

        {/* Swipe Detection logic wrapped in motion.main */}
        <motion.main 
          className="flex-1 flex items-center justify-center px-6 md:px-20 overflow-hidden"
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          onDragEnd={(_, info) => {
            if (info.offset.x < -50) next();
            if (info.offset.x > 50) prev();
          }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-7xl"
            >
              <div className="space-y-6 md:space-y-12">
                <div className="space-y-2">
                  <motion.h1 
                    className="text-5xl md:text-9xl font-black italic uppercase tracking-tighter leading-[0.85]"
                  >
                    {slides[current].title}
                  </motion.h1>
                  {slides[current].subtitle && (
                    <div className="flex items-center gap-2 md:gap-4 text-primary">
                      <div className="h-[1px] md:h-[2px] w-6 md:w-12 bg-primary" />
                      <span className="text-[10px] md:text-xl font-mono uppercase tracking-[0.2em]">{slides[current].subtitle}</span>
                    </div>
                  )}
                </div>

                <div className="pt-4 md:pt-10">
                  {slides[current].content}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.main>

        <footer className="p-6 md:p-12 flex flex-col md:flex-row justify-between items-center gap-6 md:items-end">
          <div className="flex flex-col gap-2 md:gap-4 items-center md:items-start w-full md:w-auto">
             <div className="text-[8px] md:text-[10px] font-mono opacity-40 uppercase tracking-[0.5em]">Frame_0{current+1}</div>
             <div className="flex gap-1">
                {slides.map((_, i) => (
                  <div key={i} className={`h-1 transition-all duration-500 ${i === current ? 'w-8 md:w-16 bg-primary' : 'w-2 md:w-4 bg-white/10'}`} />
                ))}
             </div>
          </div>

          <div className="flex gap-3 w-full md:w-auto">
            <button onClick={prev} disabled={current === 0} className="flex-1 md:flex-none p-4 md:p-6 border border-white/10 rounded-2xl disabled:opacity-5">
              <ChevronLeft size={24} />
            </button>
            <button onClick={next} disabled={current === slides.length - 1} className="flex-[3] md:flex-none group flex items-center justify-center gap-4 px-6 md:pl-10 md:pr-6 py-4 md:py-6 bg-primary text-black font-black rounded-2xl active:scale-95 disabled:opacity-10">
              <span className="text-xs md:text-lg tracking-tighter uppercase italic">Next</span>
              <ChevronRight size={24} />
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}