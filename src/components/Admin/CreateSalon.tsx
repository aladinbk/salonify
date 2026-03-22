import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Scissors, Layout, Globe, LogOut, User as UserIcon } from 'lucide-react';
import { createSalon } from '../../services/salonService';
import { useAuth } from '../../contexts/AuthContext';
import { auth } from '../../firebase';

export const CreateSalon: React.FC = () => {
  const { user, refreshSalonId } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    contact: '',
    email: '',
    address: '',
    aiInstructions: 'Tu es un assistant expert pour ce salon de coiffure. Sois accueillant et aide les clients à choisir leurs services.'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    try {
      await createSalon(user.uid, formData);
      await refreshSalonId();
    } catch (error) {
      console.error(error);
      alert("Erreur lors de la création du salon.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center p-6 selection:bg-gold-500/30 selection:text-gold-200">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 flex items-center gap-4 px-6 py-3 bg-white/5 border border-white/10 rounded-2xl"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gold-500/10 rounded-full flex items-center justify-center">
            <UserIcon size={16} className="text-gold-500" />
          </div>
          <span className="text-sm text-zinc-400">{user?.email}</span>
        </div>
        <div className="w-px h-4 bg-white/10 mx-2" />
        <button 
          onClick={handleLogout}
          className="flex items-center gap-2 text-sm text-red-500 hover:text-red-400 transition-colors"
        >
          <LogOut size={16} />
          Se déconnecter
        </button>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-xl w-full bg-white/5 border border-white/10 rounded-[2.5rem] p-8 md:p-12 relative overflow-hidden group perspective-1000 card-3d"
      >
        <div className="absolute inset-0 bg-gold-gradient opacity-0 group-hover:opacity-[0.02] transition-opacity" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-gold-500/50 to-transparent" />

        <div className="flex items-center gap-6 mb-10">
          <div className="w-16 h-16 bg-gold-gradient rounded-2xl flex items-center justify-center shadow-lg shadow-gold-500/20 group-hover:scale-110 transition-transform">
            <Scissors className="text-white" size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tighter text-gold-gradient">Créez votre Salon</h1>
            <p className="text-zinc-500 text-sm uppercase tracking-widest">Lancez votre présence premium</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2 ml-1">Nom du Salon</label>
              <div className="relative">
                <Layout className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" size={18} />
                <input 
                  required
                  type="text"
                  placeholder="Ex: Mon Salon de Coiffure"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-4 focus:outline-none focus:border-gold-500/50 transition-all"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2 ml-1">Slug (URL personnalisée)</label>
              <div className="relative">
                <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" size={18} />
                <input 
                  required
                  type="text"
                  placeholder="ex: mon-salon"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-4 focus:outline-none focus:border-gold-500/50 transition-all font-mono"
                  value={formData.slug}
                  onChange={(e) => setFormData({...formData, slug: e.target.value.toLowerCase().replace(/\s+/g, '-')})}
                />
              </div>
              <p className="text-[10px] text-zinc-600 mt-2 uppercase tracking-widest">Votre salon sera accessible sur: <span className="text-gold-400">/s/{formData.slug || '...'}</span></p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2 ml-1">Contact (WhatsApp)</label>
                <input 
                  required
                  type="text"
                  placeholder="+216 12 345 678"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-4 focus:outline-none focus:border-gold-500/50 transition-all"
                  value={formData.contact}
                  onChange={(e) => setFormData({...formData, contact: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2 ml-1">Email du Salon</label>
                <input 
                  required
                  type="email"
                  placeholder="contact@monsalon.com"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-4 focus:outline-none focus:border-gold-500/50 transition-all"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2 ml-1">Adresse</label>
                <input 
                  required
                  type="text"
                  placeholder="Ex: Avenue Habib Bourguiba, Tunis"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-4 focus:outline-none focus:border-gold-500/50 transition-all"
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                />
              </div>
            </div>
          </div>

          <button 
            disabled={loading}
            type="submit"
            className="w-full bg-gold-gradient text-white font-bold py-5 rounded-2xl hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-gold-500/20 disabled:opacity-50 uppercase tracking-widest text-sm"
          >
            {loading ? 'Création en cours...' : 'Créer mon Salon'}
          </button>
        </form>
      </motion.div>
    </div>
  );
};
