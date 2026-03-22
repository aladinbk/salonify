import React, { useState, useEffect } from 'react';
import { 
  collection, 
  onSnapshot, 
  query, 
  where, 
  orderBy,
  doc,
  updateDoc,
  deleteDoc,
  addDoc
} from 'firebase/firestore';
import { db, auth } from '../../firebase';
import { 
  Calendar as CalendarIcon, 
  Users, 
  Scissors, 
  Settings, 
  LogOut, 
  CheckCircle, 
  XCircle, 
  Plus, 
  Trash2, 
  Edit2,
  TrendingUp,
  Clock,
  Globe,
  List,
  ChevronLeft,
  ChevronRight,
  User,
  Briefcase,
  MessageCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Calendar Helpers
const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();
const formatMonth = (date: Date) => {
  return new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(date);
};

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
};

interface Appointment {
  id: string;
  salonId: string;
  serviceId: string;
  employeeId: string;
  date: string;
  time: string;
  status: string;
  customerName: string;
  customerPhone: string;
  totalPrice: number;
}

interface Service {
  id: string;
  name: string;
  price: number;
  duration: number;
  category: string;
  image: string;
}

interface Employee {
  id: string;
  name: string;
  role: string;
}

import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

const AdminDashboard: React.FC<{ salonId: string }> = ({ salonId }) => {
  const [activeTab, setActiveTab] = useState<'appointments' | 'services' | 'employees' | 'settings' | 'clients'>('appointments');
  const [searchTerm, setSearchTerm] = useState('');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [appointmentViewMode, setAppointmentViewMode] = useState<'list' | 'calendar'>('list');
  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date());
  const [isAddingService, setIsAddingService] = useState(false);
  const [isEditingService, setIsEditingService] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [isAddingEmployee, setIsAddingEmployee] = useState(false);
  const [isEditingEmployee, setIsEditingEmployee] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [newService, setNewService] = useState({ name: '', price: 0, duration: 30, category: 'Coiffure', image: '' });
  const [newEmployee, setNewEmployee] = useState({ name: '', role: 'Coiffeur' });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isViewingDateAppointments, setIsViewingDateAppointments] = useState(false);

  useEffect(() => {
    if (!salonId) return;

    // Subscribe to appointments
    const q = query(collection(db, `salons/${salonId}/appointments`), orderBy('date', 'desc'));
    const unsubscribeAppointments = onSnapshot(q, (snapshot) => {
      setAppointments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Appointment)));
    });

    // Subscribe to services
    const unsubscribeServices = onSnapshot(collection(db, `salons/${salonId}/services`), (snapshot) => {
      setServices(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Service)));
    });

    // Subscribe to employees
    const unsubscribeEmployees = onSnapshot(collection(db, `salons/${salonId}/employees`), (snapshot) => {
      setEmployees(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Employee)));
    });

    return () => {
      unsubscribeAppointments();
      unsubscribeServices();
      unsubscribeEmployees();
    };
  }, [salonId]);

  // Auto-expire pending appointments that are in the past
  useEffect(() => {
    if (appointments.length === 0 || !salonId) return;

    const now = new Date();
    
    const checkExpired = async () => {
      const expiredAppointments = appointments.filter(app => {
        if (app.status !== 'pending') return false;
        
        try {
          // app.date is "YYYY-MM-DD", app.time is "HH:MM"
          const datePart = app.date.includes('T') ? app.date.split('T')[0] : app.date;
          const [year, month, day] = datePart.split('-').map(Number);
          const [hours, minutes] = app.time.split(':').map(Number);
          
          if (isNaN(year) || isNaN(month) || isNaN(day) || isNaN(hours) || isNaN(minutes)) return false;
          
          const appointmentDate = new Date(year, month - 1, day, hours, minutes);
          
          // Add a small buffer (e.g., 15 minutes) or just check if it's strictly in the past
          return appointmentDate < now;
        } catch (e) {
          return false;
        }
      });

      if (expiredAppointments.length > 0) {
        for (const app of expiredAppointments) {
          await updateAppointmentStatus(app.id, 'cancelled');
        }
      }
    };

    checkExpired();
  }, [appointments, salonId]);

  const updateAppointmentStatus = async (id: string, status: string) => {
    const docRef = doc(db, `salons/${salonId}/appointments`, id);
    await updateDoc(docRef, { status });
  };

  const handleAddService = async () => {
    if (!newService.name || newService.price <= 0 || !newService.image) {
      alert("Veuillez remplir tous les champs obligatoires, y compris l'image.");
      return;
    }
    await addDoc(collection(db, `salons/${salonId}/services`), newService);
    setIsAddingService(false);
    setNewService({ name: '', price: 0, duration: 30, category: 'Coiffure', image: '' });
  };

  const handleDeleteService = async (id: string) => {
    await deleteDoc(doc(db, `salons/${salonId}/services`, id));
  };

  const handleAddEmployee = async () => {
    if (!newEmployee.name) return;
    await addDoc(collection(db, `salons/${salonId}/employees`), newEmployee);
    setIsAddingEmployee(false);
    setNewEmployee({ name: '', role: 'Coiffeur' });
  };

  const handleDeleteEmployee = async (id: string) => {
    await deleteDoc(doc(db, `salons/${salonId}/employees`, id));
  };

  const [salonSettings, setSalonSettings] = useState({ name: '', aiInstructions: '', contact: '', email: '', address: '', slug: '' });

  useEffect(() => {
    if (salonId) {
      const unsubscribe = onSnapshot(doc(db, 'salons', salonId), (doc) => {
        if (doc.exists()) {
          setSalonSettings(doc.data() as any);
        }
      });
      return () => unsubscribe();
    }
  }, [salonId]);

  const handleUpdateSettings = async () => {
    if (!salonId) return;
    await updateDoc(doc(db, 'salons', salonId), salonSettings);
    alert("Paramètres mis à jour !");
  };

  const copyBookingLink = () => {
    const link = `${window.location.origin}/s/${salonSettings.slug}`;
    navigator.clipboard.writeText(link);
    alert("Lien de réservation copié !");
  };

  const handleUpdateEmployee = async () => {
    if (!editingEmployee) return;
    try {
      await updateDoc(doc(db, `salons/${salonId}/employees`, editingEmployee.id), {
        name: editingEmployee.name,
        role: editingEmployee.role
      });
      setIsEditingEmployee(false);
      setEditingEmployee(null);
    } catch (error) {
      console.error("Error updating employee:", error);
    }
  };

  const handleUpdateService = async () => {
    if (!editingService || !editingService.image) {
      alert("L'image est obligatoire.");
      return;
    }
    try {
      await updateDoc(doc(db, `salons/${salonId}/services`, editingService.id), {
        name: editingService.name,
        price: editingService.price,
        duration: editingService.duration,
        category: editingService.category,
        image: editingService.image
      });
      setIsEditingService(false);
      setEditingService(null);
    } catch (error) {
      console.error("Error updating service:", error);
    }
  };

  const sendReminder = (apt: Appointment) => {
    const service = services.find(s => s.id === apt.serviceId)?.name || 'votre prestation';
    const message = `Bonjour ${apt.customerName}, c'est un rappel pour votre rendez-vous chez ${salonSettings.name} le ${formatDate(apt.date)} à ${apt.time} pour ${service}. À bientôt !`;
    const url = `https://wa.me/${apt.customerPhone.replace(/\s/g, '').replace('+', '')}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const stats = {
    totalRevenue: appointments.filter(a => a.status === 'completed').reduce((acc, curr) => acc + (curr.totalPrice || 0), 0),
    pendingAppointments: appointments.filter(a => a.status === 'pending').length,
    todayAppointments: appointments.filter(a => {
      const today = new Date().toISOString().split('T')[0];
      const appDate = a.date.includes('T') ? a.date.split('T')[0] : a.date;
      return appDate === today;
    }).length,
    totalCustomers: new Set(appointments.map(a => a.customerPhone)).size
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex selection:bg-gold-500/30 selection:text-gold-200">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/5 p-6 flex flex-col gap-8 bg-black/20 backdrop-blur-xl relative">
        <div className="absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-gold-500/20 to-transparent" />
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 bg-gold-gradient rounded-xl flex items-center justify-center shadow-lg shadow-gold-500/20">
            <Scissors className="text-white" size={24} />
          </div>
          <span className="font-bold text-xl tracking-tighter text-gold-gradient">Salonify Admin</span>
        </div>

        <nav className="space-y-2 flex-1 relative z-10">
          <button 
            onClick={() => setActiveTab('appointments')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'appointments' ? "bg-gold-gradient text-white font-bold shadow-lg shadow-gold-500/20" : "text-neutral-400 hover:bg-white/5"}`}
          >
            <CalendarIcon size={20} />
            Rendez-vous
          </button>
          <button 
            onClick={() => setActiveTab('services')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'services' ? "bg-gold-gradient text-white font-bold shadow-lg shadow-gold-500/20" : "text-neutral-400 hover:bg-white/5"}`}
          >
            <Scissors size={20} />
            Services
          </button>
          <button 
            onClick={() => setActiveTab('employees')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'employees' ? "bg-gold-gradient text-white font-bold shadow-lg shadow-gold-500/20" : "text-neutral-400 hover:bg-white/5"}`}
          >
            <Briefcase size={20} />
            Équipe
          </button>
          <button 
            onClick={() => setActiveTab('clients')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'clients' ? "bg-gold-gradient text-white font-bold shadow-lg shadow-gold-500/20" : "text-neutral-400 hover:bg-white/5"}`}
          >
            <Users size={20} />
            Clients
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'settings' ? "bg-gold-gradient text-white font-bold shadow-lg shadow-gold-500/20" : "text-neutral-400 hover:bg-white/5"}`}
          >
            <Settings size={20} />
            Paramètres
          </button>
        </nav>

        <div className="pt-6 border-t border-white/10">
          <a 
            href={`/s/${salonSettings.slug}`} 
            target="_blank" 
            rel="noopener noreferrer"
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-neutral-400 hover:bg-white/5 transition-all mb-2"
          >
            <Globe size={20} />
            Voir mon salon
          </a>
          <button 
            onClick={() => auth.signOut()}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-500/10 transition-all"
          >
            <LogOut size={20} />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-h-screen overflow-y-auto bg-[#050505] relative flex flex-col">
        <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-gold-500/5 to-transparent pointer-events-none" />
        <div className="p-8 relative z-10 flex-1">
          <div className="max-w-6xl mx-auto space-y-8">
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 perspective-1000">
              <div className="bg-white/5 border border-white/10 p-6 rounded-3xl card-3d">
                <p className="text-neutral-400 text-[10px] uppercase tracking-[0.2em] mb-2">Revenus (Confirmés)</p>
                <h3 className="text-2xl font-bold text-gold-gradient">{stats.totalRevenue} DT</h3>
              </div>
              <div className="bg-white/5 border border-white/10 p-6 rounded-3xl card-3d">
                <p className="text-neutral-400 text-[10px] uppercase tracking-[0.2em] mb-2">En attente</p>
                <h3 className="text-2xl font-bold text-white">{stats.pendingAppointments}</h3>
              </div>
              <div className="bg-white/5 border border-white/10 p-6 rounded-3xl card-3d">
                <p className="text-neutral-400 text-[10px] uppercase tracking-[0.2em] mb-2">Aujourd'hui</p>
                <h3 className="text-2xl font-bold text-white">{stats.todayAppointments}</h3>
              </div>
              <div className="bg-white/5 border border-white/10 p-6 rounded-3xl card-3d">
                <p className="text-neutral-400 text-[10px] uppercase tracking-[0.2em] mb-2">Clients uniques</p>
                <h3 className="text-2xl font-bold text-white">{stats.totalCustomers}</h3>
              </div>
            </div>

          {/* Revenue Chart */}
          <div className="bg-white/5 border border-white/10 p-8 rounded-[40px]">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-lg font-bold">Performance Hebdomadaire</h3>
                <p className="text-neutral-400 text-sm">Revenus générés sur les 7 derniers jours.</p>
              </div>
              <div className="flex items-center gap-2 text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full text-xs font-bold">
                <TrendingUp size={14} />
                <span>+12% vs semaine dernière</span>
              </div>
            </div>
            
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={
                  Array.from({ length: 7 }).map((_, i) => {
                    const date = new Date();
                    date.setDate(date.getDate() - (6 - i));
                    const dateStr = date.toISOString().split('T')[0];
                    const dayRevenue = appointments
                      .filter(a => (a.date.includes('T') ? a.date.split('T')[0] : a.date) === dateStr && a.status === 'completed')
                      .reduce((acc, a) => acc + (a.totalPrice || 0), 0);
                    return {
                      name: new Intl.DateTimeFormat('fr-FR', { weekday: 'short' }).format(date),
                      revenue: dayRevenue
                    };
                  })
                }>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#737373', fontSize: 12 }}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#737373', fontSize: 12 }}
                  />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                    contentStyle={{ 
                      backgroundColor: '#171717', 
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '16px',
                      fontSize: '12px'
                    }}
                  />
                  <Bar dataKey="revenue" radius={[6, 6, 0, 0]}>
                    {Array.from({ length: 7 }).map((_, index) => (
                      <Cell key={`cell-${index}`} fill={index === 6 ? '#f97316' : '#404040'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <header className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                {activeTab === 'appointments' ? 'Rendez-vous' : 
                 activeTab === 'services' ? 'Services' : 
                 activeTab === 'employees' ? 'Équipe' : 
                 activeTab === 'clients' ? 'Clients' : 'Paramètres'}
              </h1>
              <p className="text-neutral-400 mt-1">Gérez votre salon en temps réel.</p>
            </div>

            {(activeTab === 'appointments' || activeTab === 'clients') && (
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="Rechercher..."
                  className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 pl-10 focus:outline-none focus:border-gold-500/50 w-64 transition-colors"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Users className="absolute left-3 top-2.5 text-neutral-500" size={18} />
              </div>
            )}
          </header>

        <AnimatePresence mode="wait">
          {activeTab === 'appointments' && (
            <motion.div 
              key="appointments"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="flex justify-between items-center mb-6">
                <div className="flex bg-white/5 rounded-xl p-1 border border-white/10">
                  <button 
                    onClick={() => setAppointmentViewMode('list')}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-all ${appointmentViewMode === 'list' ? 'bg-gold-gradient text-white shadow-lg shadow-gold-500/20' : 'text-neutral-400 hover:text-white'}`}
                  >
                    <List size={18} />
                    <span>Liste</span>
                  </button>
                  <button 
                    onClick={() => setAppointmentViewMode('calendar')}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-all ${appointmentViewMode === 'calendar' ? 'bg-gold-gradient text-white shadow-lg shadow-gold-500/20' : 'text-neutral-400 hover:text-white'}`}
                  >
                    <CalendarIcon size={18} />
                    <span>Calendrier</span>
                  </button>
                </div>
              </div>

              {appointmentViewMode === 'list' ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                  <p className="text-neutral-400 mb-2">En attente</p>
                  <p className="text-4xl font-bold text-gold-500">{stats.pendingAppointments}</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                  <p className="text-neutral-400 mb-2">Aujourd'hui</p>
                  <p className="text-4xl font-bold text-emerald-500">{stats.todayAppointments}</p>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/5">
                      <th className="p-4 font-semibold">Client</th>
                      <th className="p-4 font-semibold">Service</th>
                      <th className="p-4 font-semibold">Date & Heure</th>
                      <th className="p-4 font-semibold">Statut</th>
                      <th className="p-4 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments
                      .filter(apt => 
                        apt.customerName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        apt.customerPhone.includes(searchTerm)
                      )
                      .map((apt) => (
                      <tr key={apt.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{apt.customerName}</p>
                            {appointments.filter(a => a.customerPhone === apt.customerPhone).length > 1 && (
                              <span className="bg-gold-500/10 text-gold-500 text-[10px] px-1.5 py-0.5 rounded-md border border-gold-500/20 font-bold uppercase tracking-tighter">Fidèle</span>
                            )}
                          </div>
                          <p className="text-xs text-neutral-400">{apt.customerPhone}</p>
                        </td>
                        <td className="p-4">
                          <p className="font-medium">{services.find(s => s.id === apt.serviceId)?.name || 'Service inconnu'}</p>
                          <p className="text-xs text-neutral-400">{apt.totalPrice} DT</p>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <CalendarIcon size={14} className="text-neutral-400" />
                            <span className="text-sm">{apt.date}</span>
                          </div>
                          <div className="flex items-center gap-2 text-neutral-400 text-xs mt-1">
                            <Clock size={14} />
                            <span>{apt.time}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex flex-col gap-1">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                              apt.status === 'confirmed' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                              apt.status === 'pending' ? 'bg-gold-500/10 text-gold-500 border-gold-500/20' :
                              apt.status === 'completed' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                              'bg-red-500/10 text-red-500 border-red-500/20'
                            }`}>
                              {apt.status === 'confirmed' ? 'Confirmé' : 
                               apt.status === 'pending' ? 'En attente' : 
                               apt.status === 'completed' ? 'Terminé' : 'Annulé'}
                            </span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex gap-2">
                            <button 
                              onClick={() => sendReminder(apt)}
                              className="p-2 bg-emerald-500/20 text-emerald-500 rounded-lg hover:bg-emerald-500 hover:text-white transition-colors"
                              title="Envoyer un rappel WhatsApp"
                            >
                              <MessageCircle size={18} />
                            </button>
                            {apt.status === 'pending' && (
                              <button 
                                onClick={() => updateAppointmentStatus(apt.id, 'confirmed')}
                                className="p-2 bg-emerald-500/20 text-emerald-500 rounded-lg hover:bg-emerald-500 hover:text-white transition-colors"
                              >
                                <CheckCircle size={18} />
                              </button>
                            )}
                            {apt.status === 'confirmed' && (
                              <button 
                                onClick={() => updateAppointmentStatus(apt.id, 'completed')}
                                className="p-2 bg-blue-500/20 text-blue-500 rounded-lg hover:bg-blue-500 hover:text-white transition-colors"
                              >
                                <CheckCircle size={18} />
                              </button>
                            )}
                            <button 
                              onClick={() => updateAppointmentStatus(apt.id, 'cancelled')}
                              className="p-2 bg-red-500/20 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-colors"
                            >
                              <XCircle size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold capitalize">{formatMonth(currentCalendarDate)}</h3>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setCurrentCalendarDate(new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth() - 1))}
                    className="p-2 hover:bg-white/10 rounded-xl transition-colors"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button 
                    onClick={() => setCurrentCalendarDate(new Date())}
                    className="px-4 py-2 hover:bg-white/10 rounded-xl transition-colors text-sm font-medium"
                  >
                    Aujourd'hui
                  </button>
                  <button 
                    onClick={() => setCurrentCalendarDate(new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth() + 1))}
                    className="p-2 hover:bg-white/10 rounded-xl transition-colors"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-px bg-white/10 rounded-2xl overflow-hidden border border-white/10">
                {['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'].map(day => (
                  <div key={day} className="bg-slate-900/50 py-3 text-center text-xs font-bold text-neutral-500 uppercase tracking-widest">
                    {day}
                  </div>
                ))}
                {Array.from({ length: 42 }).map((_, i) => {
                  const year = currentCalendarDate.getFullYear();
                  const month = currentCalendarDate.getMonth();
                  const firstDay = getFirstDayOfMonth(year, month);
                  const daysInMonth = getDaysInMonth(year, month);
                  const dayNumber = i - firstDay + 1;
                  const isCurrentMonth = dayNumber > 0 && dayNumber <= daysInMonth;
                  const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNumber).padStart(2, '0')}`;
                  const dayAppointments = appointments.filter(a => {
                    const appDate = a.date.includes('T') ? a.date.split('T')[0] : a.date;
                    return appDate === dateStr;
                  });
                  const isToday = new Date().toISOString().split('T')[0] === dateStr;

                  return (
                    <div 
                      key={i} 
                      onClick={() => {
                        if (isCurrentMonth) {
                          setSelectedDate(dateStr);
                          setIsViewingDateAppointments(true);
                        }
                      }}
                      className={`min-h-[120px] p-2 bg-slate-950/30 transition-colors relative ${!isCurrentMonth ? 'opacity-20' : 'hover:bg-white/5 cursor-pointer border-r border-b border-white/5'}`}
                    >
                      {isCurrentMonth && (
                        <>
                          <div className="flex justify-between items-start mb-2">
                            <span className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full ${isToday ? 'bg-gold-gradient text-white shadow-lg shadow-gold-500/20' : 'text-neutral-400'}`}>
                              {dayNumber}
                            </span>
                            {dayAppointments.length > 0 && (
                              <div className="w-2 h-2 bg-gold-500 rounded-full shadow-[0_0_8px_rgba(245,158,11,0.6)]" title={`${dayAppointments.length} rendez-vous`} />
                            )}
                          </div>
                          <div className="space-y-1">
                            {dayAppointments.slice(0, 3).map(app => (
                              <div 
                                key={app.id} 
                                className={`text-[10px] p-1 rounded border truncate ${
                                  app.status === 'pending' ? 'bg-gold-500/10 border-gold-500/20 text-gold-500' :
                                  app.status === 'confirmed' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' :
                                  app.status === 'completed' ? 'bg-blue-500/10 border-blue-500/20 text-blue-500' :
                                  'bg-red-500/10 border-red-500/20 text-red-500'
                                }`}
                              >
                                {app.time} - {app.customerName}
                              </div>
                            ))}
                            {dayAppointments.length > 3 && (
                              <div className="text-[10px] text-neutral-500 pl-1">
                                + {dayAppointments.length - 3} autres
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </motion.div>
      )}

          {activeTab === 'services' && (
            <motion.div 
              key="services"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Gestion des Services</h2>
                <button 
                  onClick={() => setIsAddingService(true)}
                  className="bg-gold-gradient text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:scale-105 transition-all shadow-lg shadow-gold-500/20"
                >
                  <Plus size={20} />
                  Nouveau Service
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {services.map((service) => (
                  <div key={service.id} className="bg-white/5 border border-white/10 rounded-2xl p-6 relative group">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <span className="text-xs font-bold text-gold-500 uppercase tracking-widest">{service.category}</span>
                        <h3 className="text-xl font-bold mt-1">{service.name}</h3>
                      </div>
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => {
                            setEditingService({ ...service, image: service.image || '' });
                            setIsEditingService(true);
                          }}
                          className="p-2 hover:bg-white/10 rounded-lg text-neutral-400"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDeleteService(service.id)}
                          className="p-2 hover:bg-red-500/20 rounded-lg text-red-500"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-neutral-400">
                      <div className="flex items-center gap-2">
                        <Clock size={16} />
                        <span>{service.duration} min</span>
                      </div>
                      <p className="text-2xl font-bold text-white">{service.price} DT</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'employees' && (
            <motion.div 
              key="employees"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Gestion de l'Équipe</h2>
                <button 
                  onClick={() => setIsAddingEmployee(true)}
                  className="bg-gold-gradient text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:scale-105 transition-all shadow-lg shadow-gold-500/20"
                >
                  <Plus size={20} />
                  Ajouter un membre
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {employees.map((employee) => (
                  <div key={employee.id} className="bg-white/5 border border-white/10 rounded-2xl p-6 relative group">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-xl font-bold">
                          {employee.name.charAt(0)}
                        </div>
                        <div>
                          <h3 className="text-xl font-bold">{employee.name}</h3>
                          <p className="text-gold-500 text-sm font-medium uppercase tracking-wider">{employee.role}</p>
                        </div>
                      </div>
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => {
                            setEditingEmployee(employee);
                            setIsEditingEmployee(true);
                          }}
                          className="p-2 hover:bg-white/10 rounded-lg text-neutral-400"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDeleteEmployee(employee.id)}
                          className="p-2 hover:bg-red-500/20 rounded-lg text-red-500"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {employees.length === 0 && (
                  <div className="col-span-full py-20 text-center bg-white/5 border border-dashed border-white/10 rounded-3xl">
                    <Users className="w-12 h-12 text-neutral-600 mx-auto mb-4" />
                    <p className="text-neutral-400">Aucun membre d'équipe pour le moment.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'clients' && (
            <motion.div 
              key="clients"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/5">
                      <th className="p-4 font-semibold">Client</th>
                      <th className="p-4 font-semibold text-center">Rendez-vous</th>
                      <th className="p-4 font-semibold">Dernière visite</th>
                      <th className="p-4 font-semibold">Total dépensé</th>
                      <th className="p-4 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from(new Set(appointments.map(a => a.customerPhone)))
                      .filter(phone => {
                        const clientApt = appointments.find(a => a.customerPhone === phone);
                        return clientApt?.customerName.toLowerCase().includes(searchTerm.toLowerCase()) || (phone as string).includes(searchTerm);
                      })
                      .map(phone => {
                      const clientAppointments = appointments.filter(a => a.customerPhone === phone);
                      const lastApt = [...clientAppointments].sort((a, b) => b.date.localeCompare(a.date))[0];
                      const totalSpent = clientAppointments
                        .filter(a => a.status === 'completed')
                        .reduce((acc, a) => acc + (a.totalPrice || 0), 0);
                      
                      return (
                        <tr key={phone as string} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="p-4">
                            <p className="font-medium">{lastApt.customerName}</p>
                            <p className="text-xs text-neutral-400">{phone as string}</p>
                          </td>
                          <td className="p-4 text-center">
                            <span className="bg-white/10 px-3 py-1 rounded-full text-xs font-bold">
                              {clientAppointments.length}
                            </span>
                          </td>
                          <td className="p-4 text-sm text-neutral-400">
                            {formatDate(lastApt.date)}
                          </td>
                          <td className="p-4 font-bold text-gold-500">
                            {totalSpent} DT
                          </td>
                          <td className="p-4">
                            <a 
                              href={`https://wa.me/${(phone as string).replace(/\s/g, '').replace('+', '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 bg-emerald-500/20 text-emerald-500 rounded-lg hover:bg-emerald-500 hover:text-white transition-colors inline-flex"
                            >
                              <MessageCircle size={18} />
                            </a>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div 
              key="settings"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl space-y-8"
            >
              <div className="bg-white/5 border border-white/10 rounded-3xl p-8 space-y-6">
                <h2 className="text-2xl font-bold">Paramètres du Salon</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-neutral-400 mb-1">Nom du Salon</label>
                    <input 
                      type="text" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold-500/50 transition-colors"
                      value={salonSettings.name}
                      onChange={(e) => setSalonSettings({...salonSettings, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-neutral-400 mb-1">Contact (WhatsApp)</label>
                    <input 
                      type="text" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold-500/50 transition-colors"
                      value={salonSettings.contact}
                      onChange={(e) => setSalonSettings({...salonSettings, contact: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-neutral-400 mb-1">Email du Salon</label>
                    <input 
                      type="email" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold-500/50 transition-colors"
                      value={salonSettings.email || ''}
                      onChange={(e) => setSalonSettings({...salonSettings, email: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-neutral-400 mb-1">Adresse</label>
                    <input 
                      type="text" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold-500/50 transition-colors"
                      value={salonSettings.address}
                      onChange={(e) => setSalonSettings({...salonSettings, address: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-neutral-400 mb-1">Instructions IA Personnalisées</label>
                    <textarea 
                      rows={4}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold-500/50 transition-colors"
                      placeholder="Ex: Propose une remise de 10% le mardi..."
                      value={salonSettings.aiInstructions}
                      onChange={(e) => setSalonSettings({...salonSettings, aiInstructions: e.target.value})}
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <button 
                    onClick={copyBookingLink}
                    className="flex-1 bg-white/5 border border-white/10 text-white font-bold py-4 rounded-xl hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
                  >
                    <Globe size={20} />
                    Copier le lien
                  </button>
                  <button 
                    onClick={handleUpdateSettings}
                    className="flex-1 bg-gold-gradient text-white font-bold py-4 rounded-xl hover:scale-[1.02] transition-all shadow-lg shadow-gold-500/20"
                  >
                    Enregistrer
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* View Appointments Modal */}
        <AnimatePresence>
          {isViewingDateAppointments && selectedDate && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-neutral-900 border border-white/10 rounded-3xl p-8 w-full max-w-2xl max-h-[80vh] overflow-y-auto"
              >
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold">Rendez-vous du {formatDate(selectedDate)}</h2>
                  <button 
                    onClick={() => setIsViewingDateAppointments(false)}
                    className="p-2 hover:bg-white/10 rounded-full transition-colors"
                  >
                    <XCircle size={24} />
                  </button>
                </div>
                
                <div className="space-y-4">
                  {appointments
                    .filter(a => a.date === selectedDate)
                    .sort((a, b) => a.time.localeCompare(b.time))
                    .map(apt => (
                      <div key={apt.id} className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <span className="text-gold-500 font-bold">{apt.time}</span>
                            <span className="font-medium">{apt.customerName}</span>
                          </div>
                          <div className="text-sm text-neutral-400">
                            {services.find(s => s.id === apt.serviceId)?.name} • {apt.totalPrice} DT
                          </div>
                          <div className="text-xs text-neutral-500 mt-1">{apt.customerPhone}</div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            apt.status === 'pending' ? 'bg-gold-500/10 text-gold-500' :
                            apt.status === 'confirmed' ? 'bg-emerald-500/10 text-emerald-500' :
                            apt.status === 'completed' ? 'bg-blue-500/10 text-blue-500' :
                            'bg-red-500/10 text-red-500'
                          }`}>
                            {apt.status}
                          </span>
                          <div className="flex gap-1">
                            {apt.status === 'pending' && (
                              <button 
                                onClick={() => updateAppointmentStatus(apt.id, 'confirmed')}
                                className="p-2 hover:bg-emerald-500/20 rounded-lg text-emerald-500 transition-colors"
                              >
                                <CheckCircle size={18} />
                              </button>
                            )}
                            {apt.status === 'confirmed' && (
                              <button 
                                onClick={() => updateAppointmentStatus(apt.id, 'completed')}
                                className="p-2 hover:bg-blue-500/20 rounded-lg text-blue-500 transition-colors"
                              >
                                <CheckCircle size={18} />
                              </button>
                            )}
                            <button 
                              onClick={() => updateAppointmentStatus(apt.id, 'cancelled')}
                              className="p-2 hover:bg-red-500/20 rounded-lg text-red-500 transition-colors"
                            >
                              <XCircle size={18} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Edit Employee Modal */}
        <AnimatePresence>
          {isEditingEmployee && editingEmployee && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-neutral-900 border border-white/10 rounded-3xl p-8 w-full max-w-md"
              >
                <h2 className="text-2xl font-bold mb-6">Modifier l'Employé</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-neutral-400 mb-1">Nom complet</label>
                    <input 
                      type="text" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold-500/50 transition-colors"
                      value={editingEmployee.name}
                      onChange={(e) => setEditingEmployee({...editingEmployee, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-neutral-400 mb-1">Rôle / Spécialité</label>
                    <input 
                      type="text" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold-500/50 transition-colors"
                      value={editingEmployee.role}
                      onChange={(e) => setEditingEmployee({...editingEmployee, role: e.target.value})}
                    />
                  </div>
                </div>
                <div className="flex gap-3 mt-8">
                  <button 
                    onClick={() => setIsEditingEmployee(false)}
                    className="flex-1 px-4 py-3 rounded-xl border border-white/10 hover:bg-white/5 transition-colors"
                  >
                    Annuler
                  </button>
                  <button 
                    onClick={handleUpdateEmployee}
                    className="flex-1 bg-gold-gradient text-white font-bold px-4 py-3 rounded-xl hover:scale-[1.02] transition-all shadow-lg shadow-gold-500/20"
                  >
                    Enregistrer
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Edit Service Modal */}
        <AnimatePresence>
          {isEditingService && editingService && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-neutral-900 border border-white/10 rounded-3xl p-8 w-full max-w-md"
              >
                <h2 className="text-2xl font-bold mb-6">Modifier le Service</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-neutral-400 mb-1">Nom du service</label>
                      <input 
                        type="text" 
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold-500/50 transition-colors"
                        value={editingService.name}
                        onChange={(e) => setEditingService({...editingService, name: e.target.value})}
                      />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-neutral-400 mb-1">Prix (DT)</label>
                      <input 
                        type="number" 
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold-500/50 transition-colors"
                        value={editingService.price}
                        onChange={(e) => setEditingService({...editingService, price: Number(e.target.value)})}
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-neutral-400 mb-1">Durée (min)</label>
                      <input 
                        type="number" 
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold-500/50 transition-colors"
                        value={editingService.duration}
                        onChange={(e) => setEditingService({...editingService, duration: Number(e.target.value)})}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-neutral-400 mb-1">Catégorie</label>
                    <select 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold-500/50 transition-colors"
                      value={editingService.category}
                      onChange={(e) => setEditingService({...editingService, category: e.target.value})}
                    >
                      <option value="Coiffure">Coiffure</option>
                      <option value="Barbe">Barbe</option>
                      <option value="Soin">Soin</option>
                      <option value="Coloration">Coloration</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-neutral-400 mb-1">URL de l'image (obligatoire)</label>
                    <input 
                      type="text" 
                      placeholder="https://images.unsplash.com/..."
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold-500/50 transition-colors"
                      value={editingService.image}
                      onChange={(e) => setEditingService({...editingService, image: e.target.value})}
                    />
                    {editingService.image && (
                      <div className="mt-2 w-20 h-20 rounded-lg overflow-hidden border border-white/10">
                        <img src={editingService.image} alt="Aperçu" className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-3 mt-8">
                  <button 
                    onClick={() => setIsEditingService(false)}
                    className="flex-1 px-4 py-3 rounded-xl border border-white/10 hover:bg-white/5 transition-colors"
                  >
                    Annuler
                  </button>
                  <button 
                    onClick={handleUpdateService}
                    className="flex-1 bg-gold-gradient text-white font-bold px-4 py-3 rounded-xl hover:scale-[1.02] transition-all shadow-lg shadow-gold-500/20"
                  >
                    Enregistrer
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Add Service Modal */}
        <AnimatePresence>
          {isAddingService && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-neutral-900 border border-white/10 rounded-3xl p-8 w-full max-w-md"
              >
                <h2 className="text-2xl font-bold mb-6">Ajouter un Service</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-neutral-400 mb-1">Nom du service</label>
                    <input 
                      type="text" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold-500/50 transition-colors"
                      value={newService.name}
                      onChange={(e) => setNewService({...newService, name: e.target.value})}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-neutral-400 mb-1">Prix (DT)</label>
                      <input 
                        type="number" 
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold-500/50 transition-colors"
                        value={newService.price}
                        onChange={(e) => setNewService({...newService, price: Number(e.target.value)})}
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-neutral-400 mb-1">Durée (min)</label>
                      <input 
                        type="number" 
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold-500/50 transition-colors"
                        value={newService.duration}
                        onChange={(e) => setNewService({...newService, duration: Number(e.target.value)})}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-neutral-400 mb-1">Catégorie</label>
                    <select 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold-500/50 transition-colors"
                      value={newService.category}
                      onChange={(e) => setNewService({...newService, category: e.target.value})}
                    >
                      <option value="Coiffure">Coiffure</option>
                      <option value="Barbe">Barbe</option>
                      <option value="Soins">Soins</option>
                      <option value="Enfants">Enfants</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-neutral-400 mb-1">URL de l'image (obligatoire)</label>
                    <input 
                      type="text" 
                      placeholder="https://images.unsplash.com/..."
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold-500/50 transition-colors"
                      value={newService.image}
                      onChange={(e) => setNewService({...newService, image: e.target.value})}
                    />
                    {newService.image && (
                      <div className="mt-2 w-20 h-20 rounded-lg overflow-hidden border border-white/10">
                        <img src={newService.image} alt="Aperçu" className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>
                  <div className="flex gap-4 mt-8">
                    <button 
                      onClick={() => setIsAddingService(false)}
                      className="flex-1 px-4 py-3 rounded-xl border border-white/10 hover:bg-white/5 transition-colors"
                    >
                      Annuler
                    </button>
                    <button 
                      onClick={handleAddService}
                      className="flex-1 bg-gold-gradient text-white font-bold rounded-xl hover:scale-[1.02] transition-all shadow-lg shadow-gold-500/20 py-3"
                    >
                      Enregistrer
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
        {/* Add Employee Modal */}
        <AnimatePresence>
          {isAddingEmployee && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-neutral-900 border border-white/10 rounded-3xl p-8 w-full max-w-md"
              >
                <h2 className="text-2xl font-bold mb-6">Ajouter un Membre</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-neutral-400 mb-1">Nom complet</label>
                    <input 
                      type="text" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold-500/50 transition-colors"
                      value={newEmployee.name}
                      onChange={(e) => setNewEmployee({...newEmployee, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-neutral-400 mb-1">Rôle / Spécialité</label>
                    <select 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold-500/50 transition-colors"
                      value={newEmployee.role}
                      onChange={(e) => setNewEmployee({...newEmployee, role: e.target.value})}
                    >
                      <option value="Coiffeur">Coiffeur</option>
                      <option value="Barbier">Barbier</option>
                      <option value="Coloriste">Coloriste</option>
                      <option value="Esthéticienne">Esthéticienne</option>
                      <option value="Apprenti">Apprenti</option>
                    </select>
                  </div>
                  <div className="flex gap-4 mt-8">
                    <button 
                      onClick={() => setIsAddingEmployee(false)}
                      className="flex-1 px-4 py-3 rounded-xl border border-white/10 hover:bg-white/5 transition-colors"
                    >
                      Annuler
                    </button>
                    <button 
                      onClick={handleAddEmployee}
                      className="flex-1 bg-gold-gradient text-white font-bold rounded-xl hover:scale-[1.02] transition-all shadow-lg shadow-gold-500/20 py-3"
                    >
                      Ajouter
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
          </div>
        </div>
        
        {/* Admin Footer */}
        <footer className="mt-auto border-t border-white/5 bg-black/40 py-10 px-8">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-3 group cursor-default">
              <div className="w-10 h-10 bg-gold-gradient rounded-xl flex items-center justify-center shadow-lg shadow-gold-500/20 group-hover:rotate-6 transition-transform">
                <Scissors className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold tracking-tighter text-gold-gradient leading-none">Salonify Admin</span>
                <span className="text-[8px] uppercase tracking-[0.2em] text-zinc-500 mt-1">Dashboard v2.0</span>
              </div>
            </div>
            <p className="text-zinc-600 text-[10px] uppercase tracking-[0.3em] font-light">
              © 2026 Système de Gestion de Salon. Tous droits réservés.
            </p>
            <div className="flex gap-8">
              {['Support', 'Documentation', 'Status'].map((item) => (
                <a 
                  key={item}
                  href="#" 
                  className="text-zinc-500 hover:text-gold-400 transition-all text-[10px] uppercase tracking-[0.2em] hover:translate-x-1"
                >
                  {item}
                </a>
              ))}
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default AdminDashboard;
