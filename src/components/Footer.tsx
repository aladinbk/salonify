import React from 'react';
import { Scissors, Instagram, Facebook, Twitter, Mail, Phone, MapPin } from 'lucide-react';
import { useSalon } from '../contexts/SalonContext';

export const Footer = () => {
  const { salon } = useSalon();

  return (
    <footer className="relative mt-20 border-t border-white/5 bg-[#050505] overflow-hidden">
      {/* Decorative Gold Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-gold-500/50 to-transparent" />
      
      <div className="max-w-7xl mx-auto px-6 pt-24 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-20">
          {/* Brand Section */}
          <div className="space-y-8">
            <div className="flex items-center gap-3 group cursor-default">
              <div className="w-12 h-12 bg-gold-gradient rounded-2xl flex items-center justify-center shadow-xl shadow-gold-500/20 transform group-hover:rotate-12 transition-transform duration-500">
                <Scissors className="w-7 h-7 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-bold tracking-tighter text-gold-gradient leading-none">
                  {salon?.name || 'Salonify'}
                </span>
                <span className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 mt-1">L'Art de la Beauté</span>
              </div>
            </div>
            <p className="text-zinc-400 text-sm leading-relaxed max-w-xs font-light">
              L'excellence de la coiffure et du soin, sublimée par une expérience digitale premium. 
              Réservez votre moment de beauté en quelques clics.
            </p>
            <div className="flex gap-4">
              {[Instagram, Facebook, Twitter].map((Icon, i) => (
                <a 
                  key={i} 
                  href="#" 
                  className="w-11 h-11 rounded-xl border border-white/5 flex items-center justify-center text-zinc-400 hover:text-gold-400 hover:border-gold-500/30 transition-all hover:bg-gold-500/5 hover:-translate-y-1"
                >
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold mb-6 text-sm uppercase tracking-widest">Navigation</h4>
            <ul className="space-y-4">
              {['Accueil', 'Services', 'Réservation', 'Contact'].map((item) => (
                <li key={item}>
                  <a href={`#${item.toLowerCase()}`} className="text-zinc-500 hover:text-gold-400 transition-colors text-sm flex items-center gap-2 group">
                    <span className="w-1.5 h-1.5 rounded-full bg-gold-500 scale-0 group-hover:scale-100 transition-transform" />
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-white font-bold mb-6 text-sm uppercase tracking-widest">Contact</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-zinc-500 text-sm">
                <MapPin className="w-5 h-5 text-gold-500 shrink-0" />
                <span>{salon?.address || 'Tunis, Tunisie'}</span>
              </li>
              <li className="flex items-center gap-3 text-zinc-500 text-sm">
                <Phone className="w-5 h-5 text-gold-500 shrink-0" />
                <span>{salon?.contact || '+216 58 612 156'}</span>
              </li>
              <li className="flex items-center gap-3 text-zinc-500 text-sm">
                <Mail className="w-5 h-5 text-gold-500 shrink-0" />
                <span>{salon?.email || `contact@${salon?.slug || 'salonify'}.tn`}</span>
              </li>
            </ul>
          </div>

          {/* Newsletter/CTA */}
          <div className="bg-white/5 rounded-3xl p-6 border border-white/10 relative group overflow-hidden">
            <div className="absolute inset-0 bg-gold-gradient opacity-0 group-hover:opacity-[0.03] transition-opacity" />
            <h4 className="text-white font-bold mb-4 text-sm uppercase tracking-widest">Newsletter</h4>
            <p className="text-zinc-500 text-xs mb-4">Recevez nos offres exclusives et conseils beauté.</p>
            <div className="flex gap-2">
              <input 
                type="email" 
                placeholder="Votre email" 
                className="bg-black/50 border border-white/10 rounded-xl px-4 py-2 text-xs flex-1 focus:outline-none focus:border-gold-500/50 transition-colors"
              />
              <button className="bg-gold-gradient text-white px-4 py-2 rounded-xl text-xs font-bold shadow-lg shadow-gold-500/20 hover:scale-105 transition-transform">
                OK
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-zinc-600 text-[10px] uppercase tracking-[0.2em]">
            © 2026 {salon?.name || 'Salonify'}. Tous droits réservés.
          </p>
          <div className="flex gap-8">
            <a href="#" className="text-zinc-600 hover:text-zinc-400 text-[10px] uppercase tracking-[0.2em] transition-colors">Mentions Légales</a>
            <a href="#" className="text-zinc-600 hover:text-zinc-400 text-[10px] uppercase tracking-[0.2em] transition-colors">Confidentialité</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
