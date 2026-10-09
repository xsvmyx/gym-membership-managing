import React from 'react';
import { Mail, Phone, MapPin, MessageSquare, Clock } from 'lucide-react';

export const ContactPage: React.FC = () => {
  return (
    <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
          Support & <span className="text-red-500">Contact</span>
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          Centre d'assistance pour les gérants de la salle ENERGY GYM.
        </p>
      </div>

      {/* Clean Placeholder Container */}
      <div className="relative rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 backdrop-blur-xl p-8 sm:p-12 shadow-xl dark:shadow-2xl flex flex-col items-center text-center overflow-hidden">
        {/* Glow */}
        <div className="absolute top-0 right-1/4 w-64 h-64 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="w-16 h-16 rounded-2xl bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 flex items-center justify-center text-red-500 mb-6 shadow-inner">
          <MessageSquare className="w-8 h-8" />
        </div>

        <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Assistance ENERGY GYM Manager</h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-md mt-2 leading-relaxed">
          Cette section permettra prochainement de contacter directement l'assistance technique,
          d'envoyer des notifications SMS groupées aux adhérents ou de générer des tickets d'incident.
        </p>

        {/* Contact info grid cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full mt-10 text-left">
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800/80 flex flex-col gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-red-500" /> Email Support
            </span>
            <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">support@energygym.com</span>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800/80 flex flex-col gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-red-500" /> Téléphone
            </span>
            <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">+33 1 89 20 40 00</span>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800/80 flex flex-col gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-red-500" /> Horaires
            </span>
            <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">7j/7 - 06:00 à 23:00</span>
          </div>
        </div>


        <div className="mt-8 flex items-center gap-2 text-xs text-zinc-500">
          <MapPin className="w-3.5 h-3.5 text-zinc-600" />
          <span>ENERGY GYM Fitness Club - Paris & Agglomération</span>
        </div>

      </div>
    </div>
  );
};
