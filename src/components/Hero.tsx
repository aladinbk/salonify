import React from 'react';
import { motion } from 'motion/react';
import { ThreeDCard } from './ThreeDCard';
import { Sparkles, ArrowRight, MessageSquare } from 'lucide-react';

export const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden bg-[#050505]">
      {/* Background Glows */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-gold-500/10 blur-[120px] rounded-full" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-gold-500/5 blur-[120px] rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/20 text-gold-500 text-xs font-semibold mb-6">
            <Sparkles className="w-3 h-3" />
            <span>Salonify - L'excellence à La Manouba</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-bold tracking-tighter text-white leading-[0.9] mb-8">
            VOTRE STYLE <br />
            <span className="text-gold-gradient italic text-7xl md:text-9xl">SUBLIMÉ</span>
          </h1>
          <p className="text-lg text-zinc-400 max-w-lg mb-10 leading-relaxed">
            Découvrez Salonify, votre destination beauté de prestige à La Manouba. Une fusion entre tradition et modernité pour un look irréprochable.
          </p>
          <div className="flex flex-wrap gap-4">
            <button 
              onClick={() => document.getElementById('reservation')?.scrollIntoView({ behavior: 'smooth' })}
              className="group px-8 py-4 bg-gold-gradient text-white font-bold rounded-2xl flex items-center gap-2 hover:scale-105 transition-all duration-300 shadow-2xl shadow-gold-500/20"
            >
              Réserver Maintenant
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <a 
              href="https://wa.me/21658612156"
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 bg-white/5 text-white font-bold rounded-2xl border border-white/10 hover:bg-white/10 transition-all flex items-center gap-2"
            >
              <MessageSquare className="w-5 h-5 text-gold-500" />
              Contact Direct
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8, rotateY: 20 }}
          animate={{ opacity: 1, scale: 1, rotateY: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="hidden lg:block perspective-1000"
        >
          <ThreeDCard className="aspect-[4/5] p-2 overflow-hidden">
            <img 
              src="https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&q=80&w=1000" 
              alt="Barber Shop" 
              className="w-full h-full object-cover rounded-xl"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-8">
              <p className="text-white font-bold text-2xl mb-2">L'Art de la Coupe</p>
              <p className="text-zinc-400 text-sm">Précision, Style & Élégance</p>
            </div>
          </ThreeDCard>
        </motion.div>
      </div>
    </section>
  );
};
