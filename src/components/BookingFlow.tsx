import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  format, 
  addDays, 
  startOfToday, 
  isSameDay, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isBefore, 
  startOfDay,
  getDay,
  isSameMonth
} from 'date-fns';
import { fr } from 'date-fns/locale';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Scissors, 
  CheckCircle2, 
  MessageSquare, 
  User, 
  Mail, 
  ChevronLeft, 
  ChevronRight,
  Trash2,
  Edit2,
  Plus,
  CreditCard
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { useSalon } from '../contexts/SalonContext';
import { getServices, createAppointment } from '../services/salonService';

const TIME_SLOTS = [
  '09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00', '18:00'
];

export const BookingFlow = () => {
  // BookingFlow component
  const { salon } = useSalon();
  const [step, setStep] = useState(1);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [services, setServices] = useState<any[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [bookingData, setBookingData] = useState({
    services: [] as any[],
    date: startOfToday(),
    time: null as string | null,
    client: { name: '', email: '', phone: '' }
  });

  useEffect(() => {
    if (salon?.id) {
      getServices(salon.id).then(data => {
        setServices(data || []);
        setLoadingServices(false);
      });
    }
  }, [salon?.id]);

  const handleWhatsAppBooking = () => {
    if (bookingData.services.length === 0 || !bookingData.time) return;
    
    const servicesList = bookingData.services.map(s => `- ${s.name} (${s.price} TND)`).join('\n');
    const totalPrice = bookingData.services.reduce((acc, s) => acc + s.price, 0);

    const message = `*Confirmation de Réservation - ${salon?.name || 'Salonify'}*
-------------------------------
Bonjour ${bookingData.client.name},

Votre réservation a été enregistrée avec succès !

📅 *Date :* ${format(bookingData.date, 'dd MMMM yyyy', { locale: fr })}
🕒 *Heure :* ${bookingData.time}
✂️ *Services :*
${servicesList}
💰 *Total :* ${totalPrice} TND

📍 *Adresse :* ${salon?.address || 'Notre salon'}
📞 *Contact :* ${salon?.contact || ''}

Merci de votre confiance !`;
    
    const encodedMessage = encodeURIComponent(message);
    // Send to the customer's phone number
    const customerPhone = bookingData.client.phone.replace(/\s/g, '').replace('+', '');
    window.open(`https://wa.me/${customerPhone}?text=${encodedMessage}`, '_blank');
  };

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const toggleService = (service: any) => {
    setBookingData(prev => {
      const exists = prev.services.find(s => s.id === service.id);
      if (exists) {
        return { ...prev, services: prev.services.filter(s => s.id !== service.id) };
      }
      return { ...prev, services: [...prev.services, service] };
    });
  };

  const confirmBooking = async () => {
    if (!salon?.id) return;
    
    const totalPrice = bookingData.services.reduce((acc, s) => acc + s.price, 0);
    
    try {
      await createAppointment(salon.id, {
        serviceId: bookingData.services[0].id, // For now just take the first or join them
        serviceIds: bookingData.services.map(s => s.id),
        customerName: bookingData.client.name,
        customerEmail: bookingData.client.email,
        customerPhone: bookingData.client.phone,
        date: format(bookingData.date, 'yyyy-MM-dd'),
        time: bookingData.time,
        totalPrice: totalPrice,
        status: 'pending'
      });
      
      handleWhatsAppBooking();
      nextStep();
    } catch (error) {
      console.error("Error creating appointment:", error);
    }
  };

  const steps = [
    { id: 1, title: 'Services', icon: Scissors },
    { id: 2, title: 'Date & Heure', icon: CalendarIcon },
    { id: 3, title: 'Récapitulatif', icon: CheckCircle2 },
    { id: 4, title: 'Paiement', icon: CreditCard },
    { id: 5, title: 'Confirmation', icon: CheckCircle2 },
  ];

  // Calendar logic
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startDay = getDay(monthStart); // 0 (Sun) to 6 (Sat)
  const blanks = Array(startDay === 0 ? 6 : startDay - 1).fill(null); // Adjust for Monday start

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const totalPrice = bookingData.services.reduce((acc, s) => acc + s.price, 0);

  return (
    <section id="reservation" className="py-24 bg-[#050505] relative overflow-hidden">
      <div className="max-w-4xl mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-white mb-4 tracking-tight">Réservez votre séance</h2>
          <p className="text-zinc-400">Une expérience personnalisée en quelques étapes simples.</p>
          
          <div className="mt-8 flex flex-wrap justify-center gap-6 text-sm text-zinc-500">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-gold-500/10 text-gold-500 flex items-center justify-center text-xs font-bold border border-gold-500/20">1</span>
              <span>Choisissez vos services</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-gold-500/10 text-gold-500 flex items-center justify-center text-xs font-bold border border-gold-500/20">2</span>
              <span>Date & Heure</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-gold-500/10 text-gold-500 flex items-center justify-center text-xs font-bold border border-gold-500/20">3</span>
              <span>Confirmation WhatsApp</span>
            </div>
          </div>
          
          <div className="mt-8 flex justify-center">
            <a 
              href="https://wa.me/21658612156?text=Bonjour%20Salonify%20Manouba!%20Je%20souhaite%20prendre%20rendez-vous."
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-gold-500/60 hover:text-gold-500 transition-colors flex items-center gap-2 underline underline-offset-4"
            >
              <MessageSquare className="w-3 h-3" />
              Ou réservez directement via WhatsApp en un clic
            </a>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="flex justify-between mb-12 relative">
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-white/5 -translate-y-1/2 z-0" />
          {steps.map((s) => (
            <div key={s.id} className="relative z-10 flex flex-col items-center gap-2">
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500",
                step >= s.id ? "bg-gold-gradient text-white shadow-lg shadow-gold-500/20" : "bg-zinc-900 text-zinc-600 border border-white/5"
              )}>
                <s.icon className="w-5 h-5" />
              </div>
              <span className={cn("text-[10px] uppercase tracking-widest font-bold", step >= s.id ? "text-white" : "text-zinc-600")}>
                {s.title}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <div className="flex-1 w-full bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-2xl">
            <AnimatePresence mode="wait">
              {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-white">1. Choisissez vos services</h3>
                  <p className="text-zinc-500 text-sm">Sélectionnez une ou plusieurs prestations.</p>
                </div>
                <div className="space-y-12">
                  {loadingServices ? (
                    <div className="text-center py-10 text-zinc-500">Chargement des services...</div>
                  ) : services.length === 0 ? (
                    <div className="text-center py-10 text-zinc-500">Aucun service disponible pour le moment.</div>
                  ) : (
                    Object.entries(
                      services.reduce((acc, service) => {
                        const category = service.category || 'Autres';
                        if (!acc[category]) acc[category] = [];
                        acc[category].push(service);
                        return acc;
                      }, {} as Record<string, any[]>)
                    ).map(([category, categoryServices]) => (
                      <div key={category} className="space-y-6">
                        <div className="flex items-center gap-4">
                          <h4 className="text-sm font-bold uppercase tracking-widest text-gold-500/60">{category}</h4>
                          <div className="h-px flex-1 bg-white/5" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {(categoryServices as any[]).map((service) => {
                            const isSelected = bookingData.services.find(s => s.id === service.id);
                            return (
                              <button
                                key={service.id}
                                onClick={() => toggleService(service)}
                                className={cn(
                                  "group relative overflow-hidden rounded-2xl border transition-all duration-500 text-left flex flex-col h-full",
                                  isSelected 
                                    ? "border-gold-500 ring-2 ring-gold-500/50 bg-gold-500/5" 
                                    : "bg-white/5 border-white/10 hover:border-white/30"
                                )}
                              >
                                <div className="aspect-video w-full overflow-hidden">
                                  <img 
                                    src={service.image || 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=400'} 
                                    alt={service.name} 
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                    referrerPolicy="no-referrer"
                                  />
                                </div>
                                <div className="p-5 flex-1 flex flex-col justify-between">
                                  <div>
                                    <h3 className="font-bold text-lg mb-1 text-white">{service.name}</h3>
                                    <p className="text-xs text-zinc-500 line-clamp-2 mb-4">{service.description || 'Une prestation de qualité pour votre bien-être.'}</p>
                                  </div>
                                  <div className="flex justify-between items-center mt-auto">
                                    <span className="text-xs text-zinc-400">{service.duration} min</span>
                                    <span className="font-bold text-gold-500">{service.price} TND</span>
                                  </div>
                                </div>
                                <div className={cn(
                                  "w-full py-2 border-t text-[10px] uppercase tracking-widest font-bold rounded-b-2xl text-center transition-all",
                                  isSelected 
                                    ? "bg-gold-gradient border-gold-500 text-white" 
                                    : "bg-white/5 border-white/5 text-zinc-500 group-hover:bg-gold-gradient group-hover:text-white"
                                )}>
                                  {isSelected ? 'Sélectionné' : 'Sélectionner'}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="flex justify-end pt-6">
                  <button 
                    disabled={bookingData.services.length === 0}
                    onClick={nextStep}
                    className="px-10 py-4 bg-gold-gradient text-white font-bold rounded-2xl disabled:opacity-50 shadow-xl shadow-gold-500/20 hover:scale-105 transition-all"
                  >
                    Continuer ({bookingData.services.length} service{bookingData.services.length > 1 ? 's' : ''})
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-white">2. Date & Heure</h3>
                  <p className="text-zinc-500 text-sm">Choisissez le moment idéal pour votre rendez-vous.</p>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-8">
                    <h4 className="text-lg font-bold text-white capitalize">
                      {format(currentMonth, 'MMMM yyyy', { locale: fr })}
                    </h4>
                    <div className="flex gap-2">
                      <button 
                        onClick={prevMonth}
                        className="p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-white transition-all"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={nextMonth}
                        className="p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-white transition-all"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-7 gap-1 mb-2">
                    {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(d => (
                      <div key={d} className="text-center text-[10px] uppercase text-zinc-500 font-bold py-2">
                        {d}
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-1">
                    {blanks.map((_, i) => (
                      <div key={`blank-${i}`} className="aspect-square" />
                    ))}
                    {daysInMonth.map((date, i) => {
                      const isSelected = isSameDay(date, bookingData.date);
                      const isPast = isBefore(date, startOfDay(new Date()));
                      return (
                        <button
                          key={i}
                          disabled={isPast}
                          onClick={() => setBookingData({ ...bookingData, date })}
                          className={cn(
                            "aspect-square rounded-xl border flex flex-col items-center justify-center gap-1 transition-all text-sm relative",
                            isSelected 
                              ? "bg-gold-gradient border-gold-500 text-white font-bold shadow-lg shadow-gold-500/20" 
                              : isPast 
                                ? "bg-transparent border-transparent text-zinc-700 cursor-not-allowed"
                                : "bg-white/5 border-white/10 text-zinc-400 hover:bg-white/10"
                          )}
                        >
                          {format(date, 'd')}
                          {isSameDay(date, new Date()) && !isSelected && (
                            <div className="absolute bottom-1 w-1 h-1 bg-gold-500 rounded-full" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                  {TIME_SLOTS.map((time) => (
                    <button
                      key={time}
                      onClick={() => setBookingData({ ...bookingData, time })}
                      className={cn(
                        "py-3 rounded-xl border text-sm font-medium transition-all",
                        bookingData.time === time ? "bg-gold-gradient border-gold-500 text-white" : "bg-white/5 border-white/10 text-zinc-400 hover:bg-white/10"
                      )}
                    >
                      {time}
                    </button>
                  ))}
                </div>

                <div className="flex justify-between items-center pt-6 border-t border-white/10">
                  <button onClick={prevStep} className="text-zinc-400 hover:text-white transition-colors font-medium">Retour</button>
                  <button 
                    disabled={!bookingData.time}
                    onClick={nextStep}
                    className="px-8 py-3 bg-gold-gradient text-white font-bold rounded-xl disabled:opacity-50 shadow-lg shadow-gold-500/20 hover:scale-105 transition-all"
                  >
                    Continuer vers le récapitulatif
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-white">3. Récapitulatif</h3>
                  <p className="text-zinc-500 text-sm">Vérifiez et modifiez votre réservation avant de continuer.</p>
                </div>

                <div className="space-y-4">
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-6 relative group overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => setStep(1)}
                        className="p-2 bg-white/10 rounded-lg text-gold-500 hover:bg-gold-500 hover:text-black transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div>
                      <p className="text-zinc-500 text-xs uppercase tracking-widest mb-4">Services Sélectionnés</p>
                      <div className="space-y-3">
                        {bookingData.services.map(service => (
                          <div key={service.id} className="flex items-center gap-4 bg-white/5 p-3 rounded-xl border border-white/5">
                            <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 border border-white/10">
                              <img 
                                src={service.image || 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=400'} 
                                alt="" 
                                className="w-full h-full object-cover" 
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            <div className="flex-1">
                              <h4 className="font-bold text-white text-sm">{service.name}</h4>
                              <p className="text-zinc-400 text-xs">{service.duration}</p>
                            </div>
                            <p className="text-gold-500 font-bold text-sm">{service.priceLabel}</p>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 pt-4 border-t border-white/10 flex justify-between items-center">
                        <span className="text-white font-bold">Total</span>
                        <span className="text-2xl font-bold text-gold-500">{totalPrice} TND</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white/5 border border-white/10 rounded-2xl p-6 relative group overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => setStep(2)}
                        className="p-2 bg-white/10 rounded-lg text-gold-500 hover:bg-gold-500 hover:text-black transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gold-500/10 flex items-center justify-center text-gold-500 flex-shrink-0">
                        <CalendarIcon className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-zinc-500 text-xs uppercase tracking-widest mb-1">Date & Heure</p>
                        <h4 className="text-lg font-bold text-white">
                          {format(bookingData.date, 'dd MMMM yyyy', { locale: fr })}
                        </h4>
                        <p className="text-zinc-400">{bookingData.time}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between pt-4">
                  <button 
                    onClick={() => { setBookingData({ ...bookingData, services: [], time: null }); setStep(1); }} 
                    className="text-red-500 hover:text-red-400 transition-colors flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Tout annuler
                  </button>
                  <button 
                    onClick={nextStep} 
                    className="px-8 py-3 bg-gold-gradient text-white font-bold rounded-xl hover:scale-105 transition-all shadow-lg shadow-gold-500/20"
                  >
                    Confirmer ces choix
                  </button>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-white">4. Vos Coordonnées & Paiement</h3>
                  <p className="text-zinc-500 text-sm">Payez un acompte de 20% pour confirmer votre rendez-vous.</p>
                </div>
                <div className="space-y-4">
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                    <input 
                      type="text" 
                      placeholder="Nom complet"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-gold-500 transition-colors"
                      value={bookingData.client.name}
                      onChange={(e) => setBookingData({ ...bookingData, client: { ...bookingData.client, name: e.target.value } })}
                    />
                  </div>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                    <input 
                      type="email" 
                      placeholder="Email"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-gold-500 transition-colors"
                      value={bookingData.client.email}
                      onChange={(e) => setBookingData({ ...bookingData, client: { ...bookingData.client, email: e.target.value } })}
                    />
                  </div>
                  <div className="relative">
                    <MessageSquare className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                    <input 
                      type="tel" 
                      placeholder="Téléphone (WhatsApp)"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-gold-500 transition-colors"
                      value={bookingData.client.phone}
                      onChange={(e) => setBookingData({ ...bookingData, client: { ...bookingData.client, phone: e.target.value } })}
                    />
                  </div>
                </div>

                <div className="bg-gold-500/10 border border-gold-500/20 rounded-2xl p-6 mt-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-zinc-400">Acompte (20%)</span>
                    <span className="text-xl font-bold text-gold-500">{(totalPrice * 0.2).toFixed(2)} TND</span>
                  </div>
                  <p className="text-xs text-zinc-500 mb-6">Le paiement sécurisé est géré via Konnect ou Flouci. Vous serez redirigé après confirmation.</p>
                  <div className="flex gap-4">
                    <div className="flex-1 h-12 bg-white/5 rounded-xl border border-white/10 flex items-center justify-center grayscale opacity-50">
                      <span className="text-xs font-bold">KONNECT</span>
                    </div>
                    <div className="flex-1 h-12 bg-white/5 rounded-xl border border-white/10 flex items-center justify-center grayscale opacity-50">
                      <span className="text-xs font-bold">FLOUCI</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between pt-4">
                  <button onClick={prevStep} className="text-zinc-400 hover:text-white transition-colors">Retour</button>
                  <button 
                    disabled={!bookingData.client.name || !bookingData.client.phone}
                    onClick={confirmBooking} 
                    className="px-8 py-3 bg-gold-gradient text-white font-bold rounded-xl disabled:opacity-50 shadow-lg shadow-gold-500/20 flex items-center gap-2 hover:scale-105 transition-all"
                  >
                    <CreditCard className="w-5 h-5" />
                    Payer & Confirmer
                  </button>
                </div>
              </motion.div>
            )}

            {step === 5 && (
              <motion.div
                key="step5"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-8"
              >
                <div className="w-20 h-20 bg-gold-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-10 h-10 text-gold-500" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Réservation Envoyée !</h3>
                <p className="text-zinc-400 mb-8 max-w-sm mx-auto">
                  Merci {bookingData.client.name}. Votre demande a été envoyée via WhatsApp. Nous vous confirmerons la disponibilité sous peu.
                </p>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-left max-w-sm mx-auto mb-8">
                  <div className="mb-4 pb-4 border-b border-white/10">
                    <p className="text-zinc-500 text-xs uppercase tracking-widest mb-2">Services</p>
                    <div className="space-y-1">
                      {bookingData.services.map(s => (
                        <div key={s.id} className="flex justify-between">
                          <span className="text-white text-sm">{s.name}</span>
                          <span className="text-zinc-400 text-sm">{s.priceLabel}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-zinc-500 text-sm">Date</span>
                    <span className="text-white font-medium">{format(bookingData.date, 'dd MMMM yyyy', { locale: fr })}</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-zinc-500 text-sm">Heure</span>
                    <span className="text-white font-medium">{bookingData.time}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-white/10">
                    <span className="text-zinc-500 text-sm">Total</span>
                    <span className="text-gold-500 font-bold">{totalPrice} TND</span>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button 
                    onClick={() => setStep(1)}
                    className="px-8 py-3 bg-white/5 text-white font-bold rounded-xl border border-white/10 hover:bg-white/10 transition-all"
                  >
                    Nouvelle réservation
                  </button>
                  <button 
                    onClick={() => {
                      const servicesList = bookingData.services.map(s => `- ${s.name}`).join('\n');
                      const message = `Bonjour ${salon?.name}! Je viens de réserver :\n${servicesList}\nDate: ${format(bookingData.date, 'dd/MM/yyyy')}\nHeure: ${bookingData.time}\nNom: ${bookingData.client.name}`;
                      window.open(`https://wa.me/${salon?.contact?.replace(/\s/g, '') || '21658612156'}?text=${encodeURIComponent(message)}`, '_blank');
                    }}
                    className="px-8 py-3 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-all flex items-center justify-center gap-2"
                  >
                    <MessageSquare className="w-5 h-5" />
                    Notifier le salon
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Booking Summary Sidebar (Desktop) */}
        <aside className="hidden lg:block w-80 space-y-6 sticky top-24">
          <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-2xl">
            <h4 className="text-sm font-bold uppercase tracking-widest text-zinc-500 mb-6 flex items-center gap-2">
              <Scissors className="w-4 h-4 text-gold-500" />
              Votre Sélection
            </h4>
            
            <div className="space-y-4 mb-8">
              {bookingData.services.length === 0 ? (
                <p className="text-zinc-600 text-sm italic">Aucun service sélectionné</p>
              ) : (
                bookingData.services.map((s) => (
                  <div key={s.id} className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <p className="text-white text-sm font-medium leading-tight">{s.name}</p>
                      <p className="text-zinc-500 text-[10px] mt-1 uppercase tracking-wider">{s.duration} min</p>
                    </div>
                    <span className="text-gold-500 text-sm font-bold">{s.price} DT</span>
                  </div>
                ))
              )}
            </div>

            {bookingData.date && (
              <div className="pt-6 border-t border-white/5 space-y-3 mb-8">
                <div className="flex items-center gap-3 text-zinc-400">
                  <CalendarIcon className="w-4 h-4 text-gold-500" />
                  <span className="text-sm">{format(bookingData.date, 'EEEE d MMMM yyyy', { locale: fr })}</span>
                </div>
                {bookingData.time && (
                  <div className="flex items-center gap-3 text-zinc-400">
                    <Clock className="w-4 h-4 text-gold-500" />
                    <span className="text-sm">{bookingData.time}</span>
                  </div>
                )}
              </div>
            )}

            <div className="pt-6 border-t border-white/10">
              <div className="flex justify-between items-center mb-2">
                <span className="text-zinc-500 text-sm">Total</span>
                <span className="text-2xl font-bold text-white">{totalPrice} DT</span>
              </div>
              <p className="text-[10px] text-zinc-600 uppercase tracking-widest">TVA incluse</p>
            </div>
          </div>

          <div className="bg-gold-500/5 border border-gold-500/10 rounded-2xl p-4 flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-gold-500/20 flex items-center justify-center shrink-0">
              <MessageSquare className="w-4 h-4 text-gold-500" />
            </div>
            <div>
              <p className="text-white text-xs font-bold mb-1">Besoin d'aide ?</p>
              <p className="text-zinc-500 text-[10px] leading-relaxed">Contactez-nous directement sur WhatsApp pour toute question particulière.</p>
            </div>
          </div>
        </aside>
      </div>
      </div>
    </section>
  );
};
