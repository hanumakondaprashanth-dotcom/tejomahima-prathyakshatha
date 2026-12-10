import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  User as UserIcon,
  Phone,
  Mail,
  FileText,
  CheckCircle2,
  AlertCircle,
  Clock4,
  Sparkles,
  CalendarCheck,
  ChevronRight,
  Shield,
  Trash2,
  Search,
  Filter,
  Check,
  X,
  Plus
} from 'lucide-react';
import { Appointment, AppointmentStatus, AppointmentType, User } from '../../types';
import { FirebaseStorageService } from '../../services/firebaseService';
import { PASTOR_IMAGE, CHURCH_LOGO } from '../../assets/images';

interface AppointmentViewProps {
  currentUser: User | null;
  onOpenAuth?: (msg?: string) => void;
  onRefresh?: () => void;
}

const APPOINTMENT_TYPES: AppointmentType[] = [
  'Pastoral Counseling',
  'Family Prayer & Blessing',
  'Spiritual Guidance',
  'Wedding Consultation',
  'House / Business Blessing',
  'General',
];

const TIME_SLOTS = [
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '02:00 PM',
  '03:30 PM',
  '05:00 PM',
  '06:30 PM',
];

export const AppointmentView: React.FC<AppointmentViewProps> = ({
  currentUser,
  onOpenAuth,
  onRefresh,
}) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [activeTab, setActiveTab] = useState<'book' | 'my' | 'admin'>('book');
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Booking Form state
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [appointmentType, setAppointmentType] = useState<AppointmentType>('Pastoral Counseling');
  
  // Default date to tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultDateStr = tomorrow.toISOString().split('T')[0];
  
  const [selectedDate, setSelectedDate] = useState<string>(defaultDateStr);
  const [selectedTime, setSelectedTime] = useState<string>('10:00 AM');
  const [notes, setNotes] = useState<string>('');

  // Admin filter
  const [adminStatusFilter, setAdminStatusFilter] = useState<'all' | AppointmentStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const isAdminOrPastor = currentUser?.role === 'admin' || currentUser?.role === 'pastor';

  useEffect(() => {
    if (currentUser?.name && !name) setName(currentUser.name);
    if (currentUser?.email && !email) setEmail(currentUser.email);
    if (currentUser?.phone && !phone) setPhone(currentUser.phone);
  }, [currentUser]);

  // Subscribe to real-time appointments
  useEffect(() => {
    const unsub = FirebaseStorageService.subscribeAppointments((list) => {
      setAppointments(list);
    });
    return () => unsub();
  }, []);

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!name.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!phone.trim()) {
      setErrorMessage('Please provide a contact phone number.');
      return;
    }
    if (!selectedDate) {
      setErrorMessage('Please select a preferred date.');
      return;
    }

    setIsLoading(true);
    try {
      const newAppointment: Appointment = {
        id: `apt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        userId: currentUser?.id || currentUser?.uid || 'guest',
        memberName: name.trim(),
        memberEmail: email.trim() || undefined,
        memberPhone: phone.trim(),
        appointmentType,
        preferredDate: selectedDate,
        preferredTime: selectedTime,
        notes: notes.trim() || undefined,
        status: 'pending',
        location: 'Church Sanctuary / Pastoral Office (Tejomahima Prathyakshatha)',
        createdAt: new Date().toISOString(),
      };

      await FirebaseStorageService.bookAppointment(newAppointment);
      setSuccessMessage('Your appointment request has been submitted to Pastor Naresh. We will confirm with you shortly.');
      setNotes('');
      if (onRefresh) onRefresh();

      // Switch to my appointments if user is logged in
      setTimeout(() => {
        if (currentUser) {
          setActiveTab('my');
        }
      }, 1800);
    } catch (err: any) {
      console.error('Error booking appointment:', err);
      setErrorMessage(err.message || 'Failed to submit appointment. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: AppointmentStatus) => {
    try {
      await FirebaseStorageService.updateAppointmentStatus(id, newStatus);
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error('Error updating appointment status:', err);
    }
  };

  const handleDeleteAppointment = async (id: string) => {
    if (!window.confirm('Are you sure you want to cancel and delete this appointment?')) return;
    try {
      await FirebaseStorageService.deleteAppointment(id);
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error('Error deleting appointment:', err);
    }
  };

  const myAppointments = appointments.filter(
    (apt) =>
      (currentUser && apt.userId === currentUser.id) ||
      (currentUser && apt.userId === currentUser.uid) ||
      (currentUser?.email && apt.memberEmail === currentUser.email) ||
      (currentUser?.phone && apt.memberPhone === currentUser.phone)
  );

  const filteredAdminAppointments = appointments.filter((apt) => {
    const matchesStatus = adminStatusFilter === 'all' || apt.status === adminStatusFilter;
    const matchesSearch =
      searchQuery.trim() === '' ||
      apt.memberName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.memberPhone.includes(searchQuery) ||
      apt.appointmentType.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status: AppointmentStatus) => {
    switch (status) {
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Confirmed
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/40">
            <Check className="w-3 h-3 text-blue-400" /> Completed
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
            <X className="w-3 h-3 text-rose-400" /> Cancelled
          </span>
        );
      case 'pending':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse">
            <Clock4 className="w-3 h-3 text-amber-400" /> Pending Review
          </span>
        );
    }
  };

  return (
    <div className="w-full px-3 py-4 flex flex-col space-y-4 text-white animate-fade-in pb-28 overflow-x-hidden">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-amber-500/30 p-5 sm:p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-amber-400/60 shadow-lg shadow-amber-500/20 bg-slate-950 shrink-0">
            <img
              src={PASTOR_IMAGE}
              alt="Pastor Naresh Koluguri"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[11px] font-bold tracking-wide uppercase mb-1">
              <Sparkles className="w-3 h-3 text-amber-400" /> Pastoral Care & Counseling
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Book an Appointment
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Schedule one-on-one time with Pastor Naresh Koluguri for pastoral counseling, family blessing, wedding consultation, or spiritual guidance.
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 mt-5 p-1 bg-slate-950/80 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('book')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'book'
                ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                : 'text-slate-400 hover:text-white'
            }`}
            id="tab-book-appointment"
          >
            <Plus className="w-3.5 h-3.5" /> Book New
          </button>

          {currentUser && (
            <button
              onClick={() => setActiveTab('my')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'my'
                  ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                  : 'text-slate-400 hover:text-white'
              }`}
              id="tab-my-appointments"
            >
              <CalendarCheck className="w-3.5 h-3.5" /> My Appointments ({myAppointments.length})
            </button>
          )}

          {isAdminOrPastor && (
            <button
              onClick={() => setActiveTab('admin')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'admin'
                  ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                  : 'text-slate-400 hover:text-white'
              }`}
              id="tab-admin-appointments"
            >
              <Shield className="w-3.5 h-3.5" /> Manage All ({appointments.length})
            </button>
          )}
        </div>
      </div>

      {/* Success / Error Alerts */}
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 flex items-start gap-3 text-xs animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold text-sm text-emerald-300">Appointment Requested!</p>
            <p className="mt-0.5">{successMessage}</p>
          </div>
          <button
            onClick={() => setSuccessMessage(null)}
            className="text-emerald-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-950/80 border border-rose-500/50 text-rose-200 flex items-start gap-3 text-xs animate-fade-in">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold text-sm text-rose-300">Notice</p>
            <p className="mt-0.5">{errorMessage}</p>
          </div>
          <button
            onClick={() => setErrorMessage(null)}
            className="text-rose-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* TAB 1: BOOK NEW APPOINTMENT */}
      {activeTab === 'book' && (
        <form
          onSubmit={handleBookAppointment}
          className="rounded-3xl bg-slate-900/90 border border-slate-800 p-5 sm:p-6 shadow-xl space-y-4"
        >
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-base font-black text-amber-200 flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-amber-400" />
              Appointment Information
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Fill in your contact details and desired meeting time.
            </p>
          </div>

          {/* Appointment Type */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Purpose / Counseling Type *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {APPOINTMENT_TYPES.map((type) => (
                <button
                  type="button"
                  key={type}
                  onClick={() => setAppointmentType(type)}
                  className={`py-2 px-3 rounded-xl text-left text-xs font-semibold border transition-all flex items-center justify-between ${
                    appointmentType === type
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-sm'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <span>{type}</span>
                  {appointmentType === type && <Check className="w-3.5 h-3.5 text-amber-400" />}
                </button>
              ))}
            </div>
          </div>

          {/* Member Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Your Full Name *
              </label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. John David"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Phone Number (WhatsApp) *
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Email Address (Optional)
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Date and Time Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Preferred Date *
              </label>
              <div className="relative">
                <CalendarIcon className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type="date"
                  value={selectedDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Preferred Time Slot *
              </label>
              <div className="relative">
                <Clock className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                <select
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 transition-colors"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Optional Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Prayer Points / Notes for Pastor (Optional)
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Briefly describe what you would like to discuss or pray about..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors resize-none"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/20 hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            id="btn-submit-appointment"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <CalendarCheck className="w-4 h-4" />
                <span>Confirm Appointment Request</span>
              </>
            )}
          </button>
        </form>
      )}

      {/* TAB 2: MY APPOINTMENTS */}
      {activeTab === 'my' && (
        <div className="space-y-3">
          {myAppointments.length === 0 ? (
            <div className="p-8 text-center rounded-3xl bg-slate-900/60 border border-slate-800 text-slate-400 space-y-2">
              <CalendarIcon className="w-10 h-10 text-slate-600 mx-auto" />
              <p className="text-sm font-bold text-slate-300">No Appointments Found</p>
              <p className="text-xs text-slate-500">
                You haven't requested any pastoral appointments yet.
              </p>
              <button
                onClick={() => setActiveTab('book')}
                className="mt-2 px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> Book an Appointment
              </button>
            </div>
          ) : (
            myAppointments.map((apt) => (
              <div
                key={apt.id}
                className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-extrabold text-amber-300 uppercase tracking-wider">
                      {apt.appointmentType}
                    </span>
                    <h4 className="text-sm font-bold text-white mt-0.5">
                      Meeting with Pastor Naresh
                    </h4>
                  </div>
                  {getStatusBadge(apt.status)}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs bg-slate-950/70 p-2.5 rounded-xl border border-slate-800/80">
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <CalendarIcon className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{apt.preferredDate}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{apt.preferredTime}</span>
                  </div>
                </div>

                {apt.notes && (
                  <p className="text-xs text-slate-400 bg-slate-950/40 p-2 rounded-lg border border-slate-800/50 italic">
                    "{apt.notes}"
                  </p>
                )}

                {apt.pastorNotes && (
                  <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs">
                    <p className="font-bold text-[11px] text-amber-300 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Note from Pastor:
                    </p>
                    <p className="mt-0.5">{apt.pastorNotes}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: ADMIN / PASTOR APPOINTMENTS MANAGEMENT */}
      {activeTab === 'admin' && isAdminOrPastor && (
        <div className="space-y-3">
          {/* Controls: Search & Filter */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search member, phone, or purpose..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 shrink-0 overflow-x-auto">
              {(['all', 'pending', 'confirmed', 'completed', 'cancelled'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setAdminStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold capitalize whitespace-nowrap transition-all ${
                    adminStatusFilter === st
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {filteredAdminAppointments.length === 0 ? (
            <div className="p-8 text-center rounded-3xl bg-slate-900/60 border border-slate-800 text-slate-400">
              <CalendarIcon className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-300">No Appointments Matching Filter</p>
            </div>
          ) : (
            filteredAdminAppointments.map((apt) => (
              <div
                key={apt.id}
                className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-black text-white">{apt.memberName}</h4>
                      {getStatusBadge(apt.status)}
                    </div>
                    <p className="text-xs font-semibold text-amber-300 mt-0.5">
                      {apt.appointmentType}
                    </p>
                  </div>

                  <button
                    onClick={() => handleDeleteAppointment(apt.id)}
                    title="Delete appointment"
                    className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-slate-950/70 p-2.5 rounded-xl border border-slate-800/80">
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <CalendarIcon className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{apt.preferredDate}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{apt.preferredTime}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <a href={`tel:${apt.memberPhone}`} className="hover:underline truncate">
                      {apt.memberPhone}
                    </a>
                  </div>
                  {apt.memberEmail && (
                    <div className="flex items-center gap-1.5 text-slate-300">
                      <Mail className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      <span className="truncate">{apt.memberEmail}</span>
                    </div>
                  )}
                </div>

                {apt.notes && (
                  <p className="text-xs text-slate-400 bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                    <span className="font-bold text-slate-300">Member Note: </span>
                    {apt.notes}
                  </p>
                )}

                {/* Status Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-800">
                  <span className="text-[11px] font-bold text-slate-400">Update Status:</span>
                  <button
                    onClick={() => handleStatusChange(apt.id, 'confirmed')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all ${
                      apt.status === 'confirmed'
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                        : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20'
                    }`}
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => handleStatusChange(apt.id, 'completed')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all ${
                      apt.status === 'completed'
                        ? 'bg-blue-500 text-white border-blue-400'
                        : 'bg-blue-500/10 text-blue-300 border-blue-500/30 hover:bg-blue-500/20'
                    }`}
                  >
                    Complete
                  </button>
                  <button
                    onClick={() => handleStatusChange(apt.id, 'cancelled')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all ${
                      apt.status === 'cancelled'
                        ? 'bg-rose-500 text-white border-rose-400'
                        : 'bg-rose-500/10 text-rose-300 border-rose-500/30 hover:bg-rose-500/20'
                    }`}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
