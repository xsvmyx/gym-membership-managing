import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Calendar, Clock, History, Trash2, ArrowUpRight } from 'lucide-react';
import { sessionService } from '../services/sessionService';
import { memberService } from '../services/memberService';
import { useNavigation } from '../context/NavigationContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';

export const SessionsPage: React.FC = () => {
  const { navigate } = useNavigation();
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useToast();

  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // 1. Fetch sessions
  const { data: sessions = [], isLoading: isLoadingSessions } = useQuery({
    queryKey: ['sessions', startDate, endDate],
    queryFn: () =>
      sessionService.listSessions({
        start_date: startDate || undefined,
        end_date: endDate || undefined,
      }),
  });

  // 2. Fetch members to map member_id -> Member Info
  const { data: members = [] } = useQuery({
    queryKey: ['members'],
    queryFn: () => memberService.listMembers(),
  });

  const memberMap = useMemo(() => {
    const map = new Map<string, (typeof members)[0]>();
    members.forEach((m) => map.set(m.id, m));
    return map;
  }, [members]);

  // 3. Delete / Revert Session Mutation
  const deleteSessionMutation = useMutation({
    mutationFn: (id: string) => sessionService.deleteSession(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
      queryClient.invalidateQueries({ queryKey: ['member'] });
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      showSuccess(
        'Check-in annulé avec succès. La séance a été recréditée sur le pass du membre.',
        'Séance Re-créditée'
      );
    },
    onError: (err) => {
      showError(getErrorMessage(err), "Erreur lors de l'annulation de la séance");
    },
  });

  // Filter sessions by member search
  const filteredSessions = useMemo(() => {
    return sessions.filter((s) => {
      const member = memberMap.get(s.member_id);
      const query = search.toLowerCase().trim();
      if (!query) return true;
      if (!member) return false;
      const fullName = `${member.first_name} ${member.last_name}`.toLowerCase();
      const phone = member.phone.toLowerCase();
      return fullName.includes(query) || phone.includes(query);
    });
  }, [sessions, memberMap, search]);

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
            Journal des <span className="text-red-500">Séances</span>
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Historique complet des entrées et check-ins à la salle de sport.
          </p>
        </div>

        <div className="flex items-center gap-2 p-2.5 rounded-2xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-400 shadow-sm dark:shadow-none">
          <History className="w-4 h-4 text-red-500" />
          <span>
            Total des passages : <strong className="text-zinc-900 dark:text-white font-mono">{sessions.length}</strong>
          </span>
        </div>
      </div>

      {/* Filter and Search Bar matching Members view structure */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-3 shadow-sm dark:shadow-none">
        {/* Search Input */}
        <div className="relative md:col-span-6">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-zinc-500" />
          <input
            type="text"
            placeholder="Filtrer par nom d'adhérent ou téléphone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 pl-10 pr-4 py-2 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500"
          />
        </div>

        {/* Date Filters */}
        <div className="md:col-span-3 flex items-center gap-2">
          <span className="text-xs font-semibold text-zinc-500 shrink-0">Du:</span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 px-3 py-2 text-xs text-zinc-900 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-red-500/50"
          />
        </div>

        <div className="md:col-span-3 flex items-center gap-2">
          <span className="text-xs font-semibold text-zinc-500 shrink-0">Au:</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 px-3 py-2 text-xs text-zinc-900 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-red-500/50"
          />
        </div>
      </div>

      {/* Table / List */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/50 backdrop-blur-xl shadow-sm dark:shadow-none">
        {isLoadingSessions ? (
          <div className="p-8 flex flex-col gap-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-12 w-full animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800/50" />
            ))}
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center">
            <History className="w-12 h-12 text-zinc-400 dark:text-zinc-600 mb-3" />
            <h3 className="text-base font-semibold text-zinc-800 dark:text-zinc-300">Aucune séance enregistrée</h3>
            <p className="text-xs text-zinc-500 max-w-xs mt-1">
              Les nouvelles séances sont créées directement via le bouton{' '}
              <strong className="text-red-500 dark:text-red-400">Check-In</strong> sur la fiche d'un membre.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-zinc-50 dark:bg-zinc-950/60 text-zinc-500 dark:text-zinc-400 uppercase tracking-wider text-[11px] font-bold border-b border-zinc-200 dark:border-zinc-800/80">
                <tr>
                  <th className="px-5 py-4">Adhérent</th>
                  <th className="px-5 py-4">Date du Passage</th>
                  <th className="px-5 py-4">Heure d'Entrée</th>
                  <th className="px-5 py-4 text-center">Durée</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/60">
                {filteredSessions.map((session) => {
                  const member = memberMap.get(session.member_id);

                  return (
                    <tr
                      key={session.id}
                      className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors group"
                    >
                      {/* Member Info */}
                      <td className="px-5 py-4 font-semibold text-zinc-900 dark:text-white">
                        {member ? (
                          <div className="flex flex-col">
                            <span className="group-hover:text-red-500 transition-colors">
                              {member.first_name} {member.last_name}
                            </span>
                            <span className="text-[11px] font-mono text-zinc-500 font-normal">
                              {member.phone}
                            </span>
                          </div>
                        ) : (
                          <span className="text-zinc-400 italic">Adhérent ID {session.member_id.substring(0, 8)}...</span>
                        )}
                      </td>

                      {/* Date */}
                      <td className="px-5 py-4 text-zinc-700 dark:text-zinc-300 font-mono text-xs">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-red-500" />
                          {session.date}
                        </span>
                      </td>

                      {/* Time */}
                      <td className="px-5 py-4 text-zinc-700 dark:text-zinc-300 font-mono text-xs">
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500" />
                          {session.time.substring(0, 5)}
                        </span>
                      </td>

                      {/* Duration */}
                      <td className="px-5 py-4 text-center">
                        <span className="inline-flex items-center gap-1 font-mono font-bold text-xs text-zinc-800 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 px-2.5 py-1 rounded-lg">
                          {session.duration} mins
                        </span>
                      </td>


                      {/* Actions: Revert session */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {member && (
                            <button
                              onClick={() => navigate('/members')}
                              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
                              title="Voir fiche membre"
                            >
                              <ArrowUpRight className="w-4 h-4" />
                            </button>
                          )}

                          <button
                            onClick={() => {
                              if (
                                window.confirm(
                                  'Annuler cette séance ? La séance sera ré-incrémentée sur le forfait du membre.'
                                )
                              ) {
                                deleteSessionMutation.mutate(session.id);
                              }
                            }}
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-950/30 transition-colors cursor-pointer"
                            title="Annuler ce passage et recréditer la séance"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
