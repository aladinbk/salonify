import React from 'react';
import { Scissors, Calendar, User, Phone, Menu, X } from 'lucide-react';
import { motion } from 'motion/react';

export const Header = () => {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-black/20 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2"
          >
            <div className="p-2 bg-gold-gradient rounded-lg shadow-lg shadow-gold-500/20">
              <Scissors className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tighter text-white">Salonify <span className="text-gold-500">Manouba</span></span>
          </motion.div>

          <nav className="hidden md:flex items-center gap-8">
            {[
              { name: 'Accueil', href: '#' },
              { name: 'Services', href: '#services' },
              { name: 'Réservation', href: '#reservation' },
              { name: 'Contact', href: '#contact' }
            ].map((item, i) => (
              <motion.a
                key={item.name}
                href={item.href}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="text-sm font-medium text-zinc-400 hover:text-gold-500 transition-colors"
              >
                {item.name}
              </motion.a>
            ))}
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={() => document.getElementById('reservation')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-6 py-2.5 bg-gold-gradient text-white text-sm font-semibold rounded-full hover:scale-105 transition-all duration-300 shadow-xl shadow-gold-500/20"
            >
              Réserver
            </motion.button>
          </nav>

          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="text-white p-2">
              {isOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden bg-zinc-900 border-b border-white/10 p-4 space-y-4"
        >
          {[
            { name: 'Accueil', href: '#' },
            { name: 'Services', href: '#services' },
            { name: 'Réservation', href: '#reservation' },
            { name: 'Contact', href: '#contact' }
          ].map((item) => (
            <a 
              key={item.name} 
              href={item.href} 
              onClick={() => setIsOpen(false)}
              className="block text-zinc-400 hover:text-white py-2"
            >
              {item.name}
            </a>
          ))}
          <button 
            onClick={() => { setIsOpen(false); document.getElementById('reservation')?.scrollIntoView({ behavior: 'smooth' }); }}
            className="w-full px-6 py-3 bg-white text-black font-semibold rounded-xl"
          >
            Réserver
          </button>
        </motion.div>
      )}
    </header>
  );
};
