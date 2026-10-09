import React, { useState } from 'react';
import {
  Calendar,
  Phone,
  CreditCard,
  Zap,
  PlusCircle,
  Clock,
  Sparkles,
  Trash2,
  AlertTriangle,
  AlertCircle,
  History,
} from 'lucide-react';

import type { MemberDetail } from '../../types';
import { Button } from '../ui/Button';

import { Badge } from '../ui/Badge';
import { useToast } from '../../context/ToastContext';
import { sessionService } from '../../services/sessionService';
import { getErrorMessage } from '../../services/api';

interface MemberCardProps {
  member: MemberDetail | null;
  isLoading?: boolean;
  onOpenAddSubscription: () => void;
  onRefresh: () => void;
  onDeleteMember?: (id: string) => Promise<void>;
}

export const MemberCard: React.FC<MemberCardProps> = ({
  member,
  isLoading = false,
  onOpenAddSubscription,
  onRefresh,
  onDeleteMember,
}) => {
  const { showSuccess, showError } = useToast();
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  if (isLoading) {
    return (
      <div className="h-96 w-full animate-pulse rounded-3xl bg-zinc-900/60 border border-zinc-800 p-8" />
    );
  }

  if (!member) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center rounded-3xl border border-dashed border-zinc-800 bg-zinc-900/30 h-full min-h-[350px]">
        <div className="w-16 h-16 rounded-2xl bg-zinc-800/80 flex items-center justify-center text-zinc-500 mb-4">
          <CreditCard className="w-8 h-8" />
        </div>
        <h3 className="text-base font-bold text-zinc-200">Sélectionnez un adhérent</h3>
        <p className="text-xs text-zinc-500 max-w-xs mt-1 leading-relaxed">
          Cliquez sur un adhérent dans la liste pour afficher ses détails, effectuer un check-in rapide ou lui attribuer un forfait.
        </p>
      </div>
    );
  }

  const activeSubscription = member.active_subscriptions?.[0] || null;
  const initials = `${member.first_name?.[0] || ''}${member.last_name?.[0] || ''}`.toUpperCase();

  const handleCheckIn = async () => {
    setIsCheckingIn(true);
    try {
      await sessionService.checkIn({
        member_id: member.id,
        duration: 60,
      });
      showSuccess(
        `Check-in enregistré pour ${member.first_name} ${member.last_name}`,
        'Entrée Validée'
      );
      onRefresh();
    } catch (err: unknown) {
      const msg = getErrorMessage(err);
      showError(msg, 'Échec du Check-In');
    } finally {
      setIsCheckingIn(false);
    }
  };

  const handleDelete = async () => {
    if (!onDeleteMember) return;
    if (
      !window.confirm(
        `Êtes-vous certain de vouloir supprimer définitivement ${member.first_name} ${member.last_name} ?`
      )
    ) {
      return;
    }
    setIsDeleting(true);
    try {
      await onDeleteMember(member.id);
      showSuccess('Adhérent supprimé avec succès.');
    } catch (err: unknown) {
      showError(getErrorMessage(err), 'Erreur lors de la suppression');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="relative flex flex-col rounded-3xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/80 backdrop-blur-xl shadow-xl dark:shadow-2xl p-6 lg:p-7 gap-6 transition-all">
      {/* Top Header: Avatar + Identity + Status */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800/80">
        <div className="flex items-center gap-4">
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-red-600 to-red-800 font-extrabold text-white text-xl shadow-lg shadow-red-900/30 border border-red-500/40">
            {initials}
          </div>
          <div className="flex flex-col">
            <h2 className="text-xl lg:text-2xl font-black text-zinc-900 dark:text-white tracking-tight">
              {member.first_name} {member.last_name}
            </h2>
            <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              <span className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500" />
                <span className="font-mono text-zinc-700 dark:text-zinc-300">{member.phone}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Delete option */}
        {onDeleteMember && (
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="p-2 rounded-xl text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
            title="Supprimer cet adhérent"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Personal Info Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="flex flex-col p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800/60">
          <span className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider flex items-center gap-1">
            <Calendar className="w-3 h-3 text-red-500" /> Inscription
          </span>
          <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 mt-1 font-mono">
            {member.registration_date || 'Aujourd’hui'}
          </span>
        </div>

        <div className="flex flex-col p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800/60">
          <span className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider flex items-center gap-1">
            <Calendar className="w-3 h-3 text-zinc-400" /> Date de Naissance
          </span>
          <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 mt-1 font-mono">
            {member.birth_date || 'Non renseignée'}
          </span>
        </div>

        <div className="flex flex-col p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800/60 col-span-2 sm:col-span-1">
          <span className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider flex items-center gap-1">
            <History className="w-3 h-3 text-red-500" /> Séances totales
          </span>
          <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 mt-1 font-mono">
            {member.session_history?.length || 0} check-ins
          </span>
        </div>
      </div>


      {/* Subscription Card Section */}
      {(() => {
        const isLowSessions = Boolean(
          activeSubscription &&
            activeSubscription.total_sessions !== null &&
            (activeSubscription.remaining_sessions === 1 || activeSubscription.remaining_sessions === 2)
        );

        return (
          <div
            className={`flex flex-col rounded-2xl bg-zinc-50 dark:bg-zinc-900 border p-4 sm:p-5 gap-3.5 transition-colors ${
              !activeSubscription
                ? 'border-red-500/40 dark:border-red-900/50'
                : isLowSessions
                ? 'border-amber-500/40 dark:border-amber-900/40'
                : 'border-zinc-200 dark:border-zinc-800/90'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                <CreditCard
                  className={`w-4 h-4 ${
                    !activeSubscription
                      ? 'text-red-500'
                      : isLowSessions
                      ? 'text-amber-500'
                      : 'text-red-500'
                  }`}
                />{' '}
                Formule en cours
              </span>
              {activeSubscription ? (
                isLowSessions ? (
                  <Badge variant="warning" size="sm">
                    {activeSubscription.remaining_sessions === 1
                      ? '1 séance restante'
                      : '2 séances restantes'}
                  </Badge>
                ) : (
                  <Badge variant="success" size="sm">
                    Actif
                  </Badge>
                )
              ) : (
                <Badge variant="danger" size="sm">
                  Inactif
                </Badge>
              )}
            </div>

            {activeSubscription ? (
              <>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-1">
                  <div className="flex flex-col">
                    <span className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                      {activeSubscription.plan_type}
                      {activeSubscription.total_sessions === null && (
                        <Sparkles className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                      )}
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 font-mono">
                      Acheté le : {new Date(activeSubscription.purchase_date).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Sessions counter */}
                  <div
                    className={`flex items-center gap-2 rounded-xl px-4 py-2 shadow-inner border ${
                      isLowSessions
                        ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-500/40 text-amber-700 dark:text-amber-300'
                        : 'bg-white dark:bg-zinc-900/90 border-zinc-200 dark:border-zinc-700/80'
                    }`}
                  >
                    <span
                      className={`text-xs font-medium ${
                        isLowSessions ? 'text-amber-600 dark:text-amber-300/90' : 'text-zinc-500 dark:text-zinc-400'
                      }`}
                    >
                      Restant :
                    </span>
                    <span
                      className={`text-sm font-extrabold font-mono ${
                        isLowSessions ? 'text-amber-600 dark:text-amber-400' : 'text-red-500 dark:text-red-400'
                      }`}
                    >
                      {activeSubscription.total_sessions === null
                        ? 'Illimité'
                        : `${activeSubscription.remaining_sessions} / ${activeSubscription.total_sessions}`}
                    </span>
                  </div>
                </div>

                {/* Message en JAUNE si 1 ou 2 séances restantes */}
                {isLowSessions && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs animate-in fade-in duration-200">
                    <AlertTriangle className="w-4 h-4 text-amber-500 dark:text-amber-400 shrink-0" />
                    <span>
                      Attention : il ne reste plus que{' '}
                      <strong className="text-amber-900 dark:text-amber-200 font-bold">
                        {activeSubscription.remaining_sessions}{' '}
                        {activeSubscription.remaining_sessions === 1
                          ? 'séance'
                          : 'séances'}
                      </strong>{' '}
                      sur cette formule !
                    </span>
                  </div>
                )}
              </>
            ) : (
              /* Message en ROUGE pour les inactifs */
              <div className="flex items-center gap-3 p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-300 text-xs animate-in fade-in duration-200">
                <AlertCircle className="w-4 h-4 text-red-500 dark:text-red-400 shrink-0" />
                <span>
                  Cet adhérent n'a aucun abonnement actif ou a épuisé son carnet de séances.
                </span>
              </div>
            )}
          </div>
        );
      })()}

      {/* Action Buttons: Check-In & Add Subscription */}
      <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
        {/* Check-In Button */}
        <Button
          onClick={handleCheckIn}
          isLoading={isCheckingIn}
          variant="primary"
          size="lg"
          className="w-full sm:flex-1 py-3 text-sm shadow-xl shadow-red-600/30"
        >
          <Zap className="w-4 h-4 fill-white shrink-0" />
          <span>Check-In</span>
        </Button>

        {/* Add Subscription Button */}
        <Button
          onClick={onOpenAddSubscription}
          variant="secondary"
          size="lg"
          className="w-full sm:w-auto py-3 text-sm border-zinc-200 dark:border-zinc-700 hover:border-red-500/50"
        >
          <PlusCircle className="w-4 h-4 text-red-500 shrink-0" />
          <span>Ajouter Formule</span>
        </Button>
      </div>

      {/* Recent Check-In History Snapshot */}
      {member.session_history && member.session_history.length > 0 && (
        <div className="flex flex-col gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800/80">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-500 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-zinc-400" /> Dernières séances
          </span>
          <div className="flex flex-col gap-1.5 max-h-36 overflow-y-auto pr-1">
            {member.session_history.slice(0, 3).map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between text-xs p-2 rounded-xl bg-zinc-50 dark:bg-zinc-950/40 border border-zinc-200 dark:border-zinc-800/50 font-mono"
              >
                <span className="text-zinc-800 dark:text-zinc-300">
                  {s.date} à {s.time.substring(0, 5)}
                </span>
                <span className="text-zinc-500">{s.duration} min</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

