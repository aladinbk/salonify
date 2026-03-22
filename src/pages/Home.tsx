import React from 'react';
import { motion } from 'motion/react';
import { Scissors, ArrowRight, Star, Shield, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const Home: React.FC = () => {
  const { user } = useAuth();
  return (
    <div className="min-h-screen bg-slate-950 text-white selection:bg-gold-500 selection:text-slate-950">
      <header className="fixed top-0 w-full z-50 bg-slate-950/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scissors className="w-6 h-6 text-gold-500" />
            <span className="text-2xl font-bold tracking-tighter">Salonify</span>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="pt-40 pb-24 px-4">
          <div className="max-w-7xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold-500/10 border border-gold-500/20 text-gold-500 text-sm font-medium mb-8"
            >
              <Star className="w-4 h-4 fill-current" />
              <span>La plateforme n°1 pour les salons en Tunisie</span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-6xl md:text-8xl font-bold tracking-tight mb-8"
            >
              Digitalisez votre <br />
              <span className="text-gold-gradient">Salon de Coiffure</span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xl text-zinc-400 max-w-2xl mx-auto mb-12 leading-relaxed"
            >
              Gérez vos rendez-vous, vos services et votre équipe avec une interface moderne et un assistant IA intelligent.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <a 
                href="#features" 
                className="w-full sm:w-auto px-8 py-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all font-medium"
              >
                Découvrir les fonctionnalités
              </a>
            </motion.div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-24 bg-white/5">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { icon: Zap, title: "Réservation Rapide", desc: "Un flux de réservation optimisé pour mobile et desktop." },
                { icon: Shield, title: "Paiements Sécurisés", desc: "Acceptez des acomptes pour réduire les rendez-vous non honorés." },
                { icon: Scissors, title: "Gestion Totale", desc: "Contrôlez vos services, votre équipe et vos horaires en un clic." }
              ].map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  viewport={{ once: true }}
                  className="p-8 rounded-3xl bg-slate-900 border border-white/5 hover:border-gold-500/50 transition-all"
                >
                  <div className="w-12 h-12 bg-gold-500/20 rounded-2xl flex items-center justify-center mb-6">
                    <feature.icon className="w-6 h-6 text-gold-500" />
                  </div>
                  <h3 className="text-xl font-bold mb-4">{feature.title}</h3>
                  <p className="text-zinc-400 leading-relaxed">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="py-12 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 text-center text-zinc-500 text-sm">
          <p>© 2026 Salonify. La solution SaaS pour les professionnels de la beauté.</p>
        </div>
      </footer>
    </div>
  );
};
