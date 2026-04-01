"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Home, Zap, Shield, Target, Rocket, Cpu } from 'lucide-react';
import Link from 'next/link';

const slides = [
  // SLIDE 1: AGENDA
  {
    title: "Agenda",
    content: (
      <div className="space-y-10 text-3xl font-bold tracking-tight">
        <div className="flex flex-col border-l-4 border-primary pl-8 py-2 bg-white/5">
          <span className="text-primary">The SECURE MetaWork Story</span>
          <span className="text-xl font-mono text-muted-foreground mt-1">Adam-Paul Smolak - CEO</span>
        </div>
        <div className="flex flex-col border-l-4 border-blue-500 pl-8 py-2">
          <span>How MetaWork enables you to create income-generating assets, at no cost</span>
          <span className="text-xl font-mono text-muted-foreground mt-1">Scott Holbrook - COO</span>
        </div>
        <div className="flex flex-col border-l-4 border-green-500 pl-8 py-2">
          <span>Demonstration - How quickly a product can be designed and listed</span>
          <span className="text-xl font-mono text-muted-foreground mt-1">Scott Holbrook - COO</span>
        </div>
        <div className="flex flex-col border-l-4 border-purple-500 pl-8 py-2">
          <span>Taking the first step - Creating your blockchain wallet</span>
          <span className="text-xl font-mono text-muted-foreground mt-1">Zak Yim - Director of Combat Sports</span>
        </div>
      </div>
    )
  },
  // SLIDE 2: ADAM-PAUL SMOLAK
  {
    title: "Adam-Paul Smolak",
    subtitle: "Founder of 20+ companies",
    content: (
      <div className="grid grid-cols-2 gap-12 text-2xl leading-relaxed">
        <div className="bg-white/5 p-8 rounded-3xl border border-white/10">
          <h3 className="text-primary font-black uppercase text-sm mb-6 tracking-widest flex items-center gap-2">
            <Target size={16} /> Enterprise History
          </h3>
          <ul className="space-y-3 opacity-90">
            <li>• 4 Factories</li>
            <li>• 3 Consulting Firms</li>
            <li>• Education Corporation</li>
            <li>• University Institute</li>
            <li>• Nightclub & Restaurant</li>
            <li className="text-primary/50 italic">• Etc...</li>
          </ul>
        </div>
        <div className="space-y-8">
          <div className="p-6 border-b border-white/10">
            <h3 className="font-bold text-blue-500 uppercase tracking-widest text-xs mb-3">Government Consulting</h3>
            <p className="font-medium text-white">President of Haiti, Sonora, Mexico, Jiangsu, China</p>
          </div>
          <div className="p-6 border-b border-white/10">
            <h3 className="font-bold text-blue-500 uppercase tracking-widest text-xs mb-3">Education & Design</h3>
            <p className="font-medium">President of EI Institute</p>
            <p className="text-lg text-muted-foreground">Supply Chain Management, Entrepreneurship Education, and Product Design</p>
          </div>
        </div>
      </div>
    )
  },
  // SLIDE 3: OUR INVENTIONS
  {
    title: "Our Inventions",
    subtitle: "A legacy of hardware innovation",
    content: (
      <div className="grid grid-cols-3 gap-6">
        {[
          { name: "AnyStrike", icon: <Zap size={20} /> },
          { name: "SuperRatchet", icon: <Cpu size={20} /> },
          { name: "Cut-proof Glove", icon: <Shield size={20} /> },
          { name: "Anymount", icon: <Target size={20} /> },
          { name: "Shoe Tattoo", icon: <Zap size={20} /> },
          { name: "Magnetic Glove", icon: <Shield size={20} /> }
        ].map((item) => (
          <div key={item.name} className="group relative overflow-hidden aspect-video bg-neutral-900 border border-white/10 rounded-2xl flex flex-col items-center justify-center p-6 transition-all hover:border-primary">
            <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="text-primary mb-4">{item.icon}</div>
            <span className="font-black text-xl tracking-tighter uppercase italic">{item.name}</span>
            <span className="text-[10px] mt-2 opacity-20 font-mono tracking-widest uppercase">Proprietary IP_0{Math.floor(Math.random()*100)}</span>
          </div>
        ))}
      </div>
    )
  },
  // SLIDE 4: FOUNDING METAWORK
  {
    title: "Founding MetaWork",
    content: (
      <div className="space-y-12">
        <div className="grid grid-cols-3 gap-4 font-mono">
          {["1. SETUP", "2. PLANNING", "3. EXECUTION"].map(step => (
            <div key={step} className="p-10 bg-primary text-black flex items-center justify-center text-4xl font-black italic skew-x-[-12deg]">
              {step}
            </div>
          ))}
        </div>
        <div className="space-y-6 text-3xl font-bold tracking-tight pl-12">
          <p className="flex gap-4 items-center"><Rocket className="text-primary" /> Eliminates the barriers to starting a business</p>
          <p className="flex gap-4 items-center"><Shield className="text-primary" /> Provides anyone the tools needed for business management</p>
          <p className="flex gap-4 items-center"><Cpu className="text-primary" /> Enables anyone to invest, or be invested in, globally</p>
        </div>
      </div>
    )
  },
  // SLIDE 5: HOW YOU MAKE MONEY (1)
  {
    title: "How You Earn",
    subtitle: "MetaManufacturing Design Platform",
    content: (
      <div className="grid grid-cols-2 gap-16 text-2xl">
        <div className="space-y-8">
          <h3 className="text-6xl font-black text-blue-500 italic uppercase">Standard</h3>
          <ul className="grid grid-cols-2 gap-4 text-xl">
            {["Shirts", "Pillows", "Backpacks", "Wallpaper", "Notebooks", "Cases"].map(i => (
              <li key={i} className="p-3 bg-white/5 border-l-2 border-blue-500">{i}</li>
            ))}
          </ul>
        </div>
        <div className="space-y-8">
          <h3 className="text-6xl font-black text-green-500 italic uppercase">3D Printed</h3>
          <ul className="space-y-4 text-xl">
            <li className="p-4 bg-white/5 border-l-2 border-green-500 font-bold tracking-tight">Statues & Figurines</li>
            <li className="p-4 bg-white/5 border-l-2 border-green-500 font-bold tracking-tight">Custom Organizers</li>
            <li className="p-4 bg-white/5 border-l-2 border-green-500 font-bold tracking-tight">Functional Clocks</li>
            <li className="text-muted-foreground italic mt-4">Anything you can imagine...</li>
          </ul>
        </div>
      </div>
    )
  },
  // SLIDE 6: YOUR AISLE
  {
    title: "Your Aisle",
    subtitle: "The Keystone of Your Business",
    content: (
      <div className="grid grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          {[
            "Sales page for your products or images (IP)",
            "Set your own sales price",
            "MetaWork fulfills all the orders",
            "Share on social media with followers"
          ].map((text, idx) => (
            <div key={idx} className="flex gap-6 items-center p-4 bg-neutral-900 border border-white/5 rounded-2xl group hover:border-primary transition-colors">
              <div className="text-4xl font-black text-primary italic opacity-20 group-hover:opacity-100 transition-opacity">0{idx+1}</div>
              <p className="text-xl font-bold leading-tight">{text}</p>
            </div>
          ))}
        </div>
        <div className="relative group">
          <div className="absolute -inset-4 bg-primary/20 rounded-[40px] blur-2xl group-hover:bg-primary/40 transition duration-1000"></div>
          <div className="relative aspect-square bg-black border border-white/20 rounded-[32px] flex items-center justify-center overflow-hidden">
             <div className="text-muted-foreground font-mono text-xs uppercase tracking-[0.4em] rotate-90">AISLE_LIVE_PREVIEW</div>
          </div>
        </div>
      </div>
    )
  },
  // SLIDE 7: THE FLOW
  {
    title: "Idea to Creation",
    subtitle: "Seamless automated infrastructure",
    content: (
      <div className="relative h-[400px] w-full border-2 border-dashed border-white/10 rounded-3xl flex items-center justify-center">
        <div className="flex gap-8 items-center text-center">
          <div className="space-y-4">
            <div className="w-24 h-24 rounded-full bg-white/5 border border-primary flex items-center justify-center mx-auto"><Target size={40} className="text-primary" /></div>
            <p className="font-mono text-sm tracking-tighter font-bold">1. DESIGN</p>
          </div>
          <div className="h-[2px] w-20 bg-primary opacity-20" />
          <div className="space-y-4">
            <div className="w-24 h-24 rounded-full bg-white/5 border border-blue-500 flex items-center justify-center mx-auto"><Shield size={40} className="text-blue-500" /></div>
            <p className="font-mono text-sm tracking-tighter font-bold">2. MINT</p>
          </div>
          <div className="h-[2px] w-20 bg-primary opacity-20" />
          <div className="space-y-4">
            <div className="w-24 h-24 rounded-full bg-white/5 border border-green-500 flex items-center justify-center mx-auto"><Rocket size={40} className="text-green-500" /></div>
            <p className="font-mono text-sm tracking-tighter font-bold">3. SELL</p>
          </div>
        </div>
      </div>
    )
  },
  // SLIDE 8: CREATE YOUR WALLET
  {
    title: "Create Your Wallet",
    subtitle: "Blockchain integration sequence",
    content: (
      <div className="grid grid-cols-2 gap-12">
        <div className="space-y-4">
          <div className="p-6 bg-white/5 rounded-2xl border border-primary/20">
            <h4 className="text-primary font-mono text-xs uppercase mb-2 tracking-widest">Initialization</h4>
            <ul className="space-y-3 font-bold text-2xl italic tracking-tighter">
              <li>1. Download the Pera Wallet App</li>
              <li>2. Create a New Wallet</li>
              <li>3. Name Your Wallet</li>
            </ul>
          </div>
          <div className="p-6 bg-white/5 rounded-2xl border border-blue-500/20">
            <h4 className="text-blue-500 font-mono text-xs uppercase mb-2 tracking-widest">Protocol Check</h4>
            <div className="flex gap-4">
              <span className="px-4 py-2 bg-blue-600 rounded-lg text-sm font-black">CREATING</span>
              <span className="px-4 py-2 bg-green-600 rounded-lg text-sm font-black">SECURING</span>
            </div>
          </div>
        </div>
        <div className="space-y-6">
          <h3 className="font-black text-xl uppercase tracking-[0.3em] text-muted-foreground border-b border-white/10 pb-4 flex items-center gap-3">
             <Shield className="text-red-500" /> Security Setup
          </h3>
          <ul className="space-y-4 text-2xl font-medium">
            <li className="flex gap-4">
               <span className="text-primary opacity-50">/</span> Select ‘More’
            </li>
            <li className="flex gap-4">
               <span className="text-primary opacity-50">/</span> Select ‘View root wallet…’
            </li>
            <li className="flex gap-4">
               <span className="text-primary opacity-50">/</span> Acknowledge the warnings
            </li>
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

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [current]);

  return (
    <div className="fixed inset-0 bg-neutral-950 text-white overflow-hidden selection:bg-primary">
      
      {/* BACKGROUND EFFECTS */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[80%] h-[80%] bg-blue-600/10 rounded-full blur-[140px] animate-mesh" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-primary/10 rounded-full blur-[140px] animate-mesh [animation-delay:4s]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:32px_32px]" />
        <div className="absolute inset-0 opacity-[0.02] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="w-full h-[1px] bg-primary/30 animate-scanline" />
        </div>
      </div>

      <div className="relative z-10 flex flex-col h-full">
        <header className="p-10 flex justify-between items-center">
          <div className="flex items-center gap-6">
            </div>
          <Link href="/dashboard" className="px-6 py-2 border border-white/10 rounded-full text-[10px] font-bold tracking-[0.3em] uppercase hover:bg-white hover:text-black transition-all">
            Exit Presentation
          </Link>
        </header>

        <main className="flex-1 flex items-center justify-center p-20">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 100, rotateY: 20 }}
              animate={{ opacity: 1, x: 0, rotateY: 0 }}
              exit={{ opacity: 0, x: -100, rotateY: -20 }}
              transition={{ type: "spring", stiffness: 100, damping: 20 }}
              className="w-full max-w-7xl"
            >
              <div className="space-y-12">
                <div className="space-y-2">
                  <motion.h1 
                    className="text-9xl font-black italic uppercase tracking-tighter leading-[0.85]"
                    style={{ WebkitTextStroke: '1px rgba(255,255,255,0.05)' }}
                  >
                    {slides[current].title}
                  </motion.h1>
                  {slides[current].subtitle && (
                    <div className="flex items-center gap-4 text-primary">
                      <div className="h-[2px] w-12 bg-primary" />
                      <span className="text-xl font-mono uppercase tracking-[0.2em]">{slides[current].subtitle}</span>
                    </div>
                  )}
                </div>

                <div className="pt-10">
                  {slides[current].content}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="p-12 flex justify-between items-end">
          <div className="flex flex-col gap-4">
             <div className="text-[10px] font-mono opacity-40 uppercase tracking-[0.5em]">Frame_0{current+1} // 0{slides.length}</div>
             <div className="flex gap-1">
                {slides.map((_, i) => (
                  <div key={i} className={`h-1 transition-all duration-500 ${i === current ? 'w-16 bg-primary' : 'w-4 bg-white/10'}`} />
                ))}
             </div>
          </div>

          <div className="flex gap-4">
            <button onClick={prev} disabled={current === 0} className="p-6 border border-white/10 rounded-2xl hover:bg-white/5 transition-colors disabled:opacity-5">
              <ChevronLeft size={32} />
            </button>
            <button onClick={next} disabled={current === slides.length - 1} className="group flex items-center gap-6 pl-10 pr-6 py-6 bg-primary text-black font-black rounded-2xl hover:bg-white transition-all active:scale-95 disabled:opacity-10">
              <span className="text-lg tracking-tighter uppercase italic">Next Segment</span>
              <ChevronRight size={32} />
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}