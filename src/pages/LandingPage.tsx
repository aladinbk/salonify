import React from 'react';
import { Header } from '../components/Header';
import { Hero } from '../components/Hero';
import { BookingFlow } from '../components/BookingFlow';
import { MapSection } from '../components/MapSection';
import { ChatBot } from '../components/ChatBot';
import { Footer } from '../components/Footer';
import { motion } from 'motion/react';
import { Scissors, Star, MapPin, Phone, MessageSquare } from 'lucide-react';
import { useSalon } from '../contexts/SalonContext';
import { Link } from 'react-router-dom';

export const LandingPage: React.FC = () => {
  const { salon, loading } = useSalon();

  if (loading) return <div className="min-h-screen bg-[#050505] flex items-center justify-center text-white">Chargement...</div>;
  if (!salon) return (
    <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center text-white p-6 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md"
      >
        <div className="w-20 h-20 bg-gold-500/20 rounded-full flex items-center justify-center mb-8 mx-auto gold-glow">
          <Scissors className="w-10 h-10 text-gold-500" />
        </div>
        <h1 className="text-3xl font-bold mb-4 tracking-tight text-gold-gradient">Salon non trouvé</h1>
        <p className="text-zinc-400 mb-8 leading-relaxed">
          Désolé, nous n'avons pas pu trouver le salon que vous recherchez. Vérifiez l'URL ou contactez l'administrateur.
        </p>
        <div className="flex flex-col gap-4">
          <Link 
            to="/" 
            className="px-8 py-4 bg-gold-gradient text-white font-bold rounded-2xl hover:scale-105 transition-all shadow-lg shadow-gold-500/20"
          >
            Retourner à l'accueil
          </Link>
          <button 
            onClick={() => window.history.back()}
            className="px-8 py-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all font-medium"
          >
            Retourner en arrière
          </button>
        </div>
      </motion.div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-gold-500/30 selection:text-gold-200">
      <Header />
      
      <main>
        <Hero />
        
        {/* Features Section */}
        <section id="services" className="py-32 bg-[#050505] relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-gold-500/20 to-transparent" />
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-20">
              <h2 className="text-4xl md:text-5xl font-bold tracking-tighter mb-4 text-gold-gradient">L'Excellence Salonify</h2>
              <p className="text-zinc-500 max-w-2xl mx-auto">Découvrez pourquoi nous sommes la référence du luxe et du style.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 perspective-1000">
              {[
                { icon: Star, title: "Expertise", desc: "Nos coiffeurs sont des maîtres artisans passionnés, formés aux dernières tendances mondiales." },
                { icon: Scissors, title: "Précision", desc: "Chaque coupe est une œuvre d'art personnalisée, adaptée à votre morphologie et votre style." },
                { icon: MapPin, title: "Luxe", desc: "Un cadre raffiné et apaisant conçu pour vous offrir un moment de détente absolue." }
              ].map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.2, duration: 0.8 }}
                  viewport={{ once: true }}
                  className="p-10 rounded-[2.5rem] bg-white/5 border border-white/10 hover:border-gold-500/30 transition-all group card-3d relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gold-gradient opacity-0 group-hover:opacity-[0.02] transition-opacity" />
                  <div className="w-16 h-16 bg-gold-500/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform gold-glow">
                    <feature.icon className="w-8 h-8 text-gold-500" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4 text-white group-hover:text-gold-400 transition-colors">{feature.title}</h3>
                  <p className="text-zinc-400 leading-relaxed text-sm">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <div className="relative">
          <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-[#050505] to-transparent z-10" />
          <BookingFlow />
          <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-[#050505] to-transparent z-10" />
        </div>

        {/* Contact/Location Section */}
        <section id="contact" className="py-32 bg-[#080808] relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
              >
                <h2 className="text-5xl font-bold mb-10 tracking-tighter text-gold-gradient">Où nous trouver ?</h2>
                <div className="space-y-8">
                  <div className="flex items-start gap-6 group">
                    <div className="w-12 h-12 rounded-xl bg-gold-500/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                      <MapPin className="w-6 h-6 text-gold-500" />
                    </div>
                    <div>
                      <p className="font-bold text-xl mb-1">Adresse</p>
                      <p className="text-zinc-400 leading-relaxed">{salon.address || 'La Manouba, Tunisie'}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-6 group">
                    <div className="w-12 h-12 rounded-xl bg-gold-500/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                      <Phone className="w-6 h-6 text-gold-500" />
                    </div>
                    <div>
                      <p className="font-bold text-xl mb-1">Contact</p>
                      <p className="text-zinc-400 leading-relaxed">{salon.contact || '+216 58 612 156'}</p>
                    </div>
                  </div>
                </div>
                
                <div className="mt-12 p-8 rounded-3xl bg-gold-gradient/5 border border-gold-500/10 flex items-center justify-between">
                  <div>
                    <p className="text-gold-400 font-bold mb-1 uppercase tracking-widest text-xs">Besoin d'aide ?</p>
                    <p className="text-zinc-300 text-sm">Contactez-nous directement sur WhatsApp</p>
                  </div>
                  <a 
                    href={`https://wa.me/${salon.contact?.replace(/\s/g, '') || '21658612156'}`} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="w-14 h-14 bg-gold-gradient rounded-2xl flex items-center justify-center text-white shadow-lg shadow-gold-500/20 hover:scale-110 transition-transform"
                  >
                    <MessageSquare className="w-7 h-7" />
                  </a>
                </div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="rounded-[3rem] overflow-hidden border border-white/10 shadow-2xl shadow-gold-500/5 relative group"
              >
                <div className="absolute inset-0 border-2 border-gold-500/20 rounded-[3rem] pointer-events-none z-10 opacity-0 group-hover:opacity-100 transition-opacity" />
                <MapSection />
              </motion.div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <ChatBot />
    </div>
  );
};
