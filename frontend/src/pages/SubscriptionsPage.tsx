import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Plus, CreditCard, Sparkles, ExternalLink, Calendar, Trash2 } from 'lucide-react';
import { subscriptionService } from '../services/subscriptionService';
import { memberService } from '../services/memberService';
import type { SubscriptionCreatePayload } from '../types';

import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { AddSubscriptionModal } from '../components/subscriptions/AddSubscriptionModal';
import { useNavigation } from '../context/NavigationContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';

export const SubscriptionsPage: React.FC = () => {
  const { navigate } = useNavigation();
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // 1. Fetch all subscriptions
  const { data: subscriptions = [], isLoading: isLoadingSubs } = useQuery({
    queryKey: ['subscriptions'],
    queryFn: () => subscriptionService.listSubscriptions(),
  });

  // 2. Fetch all members to map member_id -> Member Info
  const { data: members = [] } = useQuery({
    queryKey: ['members'],
    queryFn: () => memberService.listMembers(),
  });

  // Map member ID to member object
  const memberMap = useMemo(() => {
    const map = new Map<string, (typeof members)[0]>();
    members.forEach((m) => map.set(m.id, m));
    return map;
  }, [members]);

  // 3. Create Subscription Mutation
  const createSubMutation = useMutation({
    mutationFn: (payload: SubscriptionCreatePayload) =>
      subscriptionService.createSubscription(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['member'] });
      showSuccess('Nouvel abonnement attribué avec succès !');
    },
    onError: (err) => {
      showError(getErrorMessage(err), "Erreur lors de l'attribution");
    },
  });

  // 4. Delete Subscription Mutation
  const deleteSubMutation = useMutation({
    mutationFn: (id: string) => subscriptionService.deleteSubscription(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['member'] });
      showSuccess('Abonnement supprimé avec succès.');
    },
    onError: (err) => {
      showError(getErrorMessage(err), 'Erreur de suppression');
    },
  });

  // Filter subscriptions based on search and status
  const filteredSubscriptions = useMemo(() => {
    return subscriptions.filter((sub) => {
      const member = memberMap.get(sub.member_id);
      const memberName = member ? `${member.first_name} ${member.last_name}`.toLowerCase() : '';
      const planName = sub.plan_type.toLowerCase();
      const query = search.toLowerCase().trim();

      const matchesSearch = !query || memberName.includes(query) || planName.includes(query);

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && sub.is_active) ||
        (statusFilter === 'inactive' && !sub.is_active);

      return matchesSearch && matchesStatus;
    });
  }, [subscriptions, memberMap, search, statusFilter]);

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
            Gestion des <span className="text-red-500">Abonnements</span>
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Suivi des formules, abonnements mensuels et carnets de séances de tous les adhérents.
          </p>
        </div>

        <Button
          onClick={() => setIsAddModalOpen(true)}
          variant="primary"
          className="shadow-lg shadow-red-600/30 shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Attribuer une Formule</span>
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-3 shadow-sm dark:shadow-none">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-zinc-500" />
          <input
            type="text"
            placeholder="Rechercher par adhérent ou formule..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 pl-10 pr-4 py-2 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500"
          />
        </div>

        {/* Status Filter Pills */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800/80 shrink-0">
          {(['all', 'active', 'inactive'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                statusFilter === filter
                  ? 'bg-red-600 text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              {filter === 'all' ? 'Tous' : filter === 'active' ? 'Actifs' : 'Inactifs'}
            </button>
          ))}
        </div>
      </div>

      {/* Table / List */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/50 backdrop-blur-xl shadow-sm dark:shadow-none">
        {isLoadingSubs ? (
          <div className="p-8 flex flex-col gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-12 w-full animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800/50" />
            ))}
          </div>
        ) : filteredSubscriptions.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center">
            <CreditCard className="w-12 h-12 text-zinc-400 dark:text-zinc-600 mb-3" />
            <h3 className="text-base font-semibold text-zinc-800 dark:text-zinc-300">Aucun abonnement trouvé</h3>
            <p className="text-xs text-zinc-500 max-w-xs mt-1">
              {search
                ? 'Aucun abonnement ne correspond à vos critères de recherche.'
                : 'Aucun abonnement enregistré pour le moment.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-zinc-50 dark:bg-zinc-950/60 text-zinc-500 dark:text-zinc-400 uppercase tracking-wider text-[11px] font-bold border-b border-zinc-200 dark:border-zinc-800/80">
                <tr>
                  <th className="px-5 py-4">Adhérent</th>
                  <th className="px-5 py-4">Formule</th>
                  <th className="px-5 py-4 text-center">Séances Restantes</th>
                  <th className="px-5 py-4">Date d'Achat</th>
                  <th className="px-5 py-4 text-center">Statut</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/60">
                {filteredSubscriptions.map((sub) => {
                  const member = memberMap.get(sub.member_id);
                  const isUnlimited = sub.total_sessions === null;

                  return (
                    <tr
                      key={sub.id}
                      className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors group"
                    >
                      {/* Member Name */}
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
                          <span className="text-zinc-400 italic">Adhérent inconnu</span>
                        )}
                      </td>

                      {/* Plan Type */}
                      <td className="px-5 py-4">
                        <span className="font-medium text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                          {sub.plan_type}
                          {isUnlimited && <Sparkles className="w-3.5 h-3.5 text-amber-500" />}
                        </span>
                      </td>

                      {/* Sessions remaining */}
                      <td className="px-5 py-4 text-center">
                        <span className="font-mono font-bold text-zinc-800 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 px-2.5 py-1 rounded-lg inline-block">
                          {isUnlimited ? (
                            <span className="text-amber-500">Illimité</span>
                          ) : (
                            `${sub.remaining_sessions} / ${sub.total_sessions}`
                          )}
                        </span>
                      </td>

                      {/* Purchase date */}
                      <td className="px-5 py-4 text-zinc-500 dark:text-zinc-400 font-mono text-xs">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-zinc-400" />
                          {new Date(sub.purchase_date).toLocaleDateString()}
                        </span>
                      </td>


                      {/* Status */}
                      <td className="px-5 py-4 text-center">
                        {sub.is_active ? (
                          <Badge variant="success" size="sm">
                            Actif
                          </Badge>
                        ) : (
                          <Badge variant="danger" size="sm">
                            Inactif / Épuisé
                          </Badge>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* View member */}
                          <button
                            onClick={() => navigate('/members')}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
                            title="Voir la fiche adhérent"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => {
                              if (window.confirm('Supprimer cet abonnement ?')) {
                                deleteSubMutation.mutate(sub.id);
                              }
                            }}
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-950/30 transition-colors cursor-pointer"
                            title="Supprimer l'abonnement"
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

      {/* Add Subscription Modal */}
      <AddSubscriptionModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        membersList={members}
        onSubmit={async (payload) => {
          await createSubMutation.mutateAsync(payload);
        }}
        isLoading={createSubMutation.isPending}
      />
    </div>
  );
};
