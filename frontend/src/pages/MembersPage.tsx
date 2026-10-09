import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, UserPlus } from 'lucide-react';
import { memberService } from '../services/memberService';
import { subscriptionService } from '../services/subscriptionService';
import type { Member, MemberCreatePayload, SubscriptionCreatePayload } from '../types';

import { MemberList } from '../components/members/MemberList';
import { MemberCard } from '../components/members/MemberCard';
import { AddMemberModal } from '../components/members/AddMemberModal';
import { AddSubscriptionModal } from '../components/subscriptions/AddSubscriptionModal';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';

export const MembersPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useToast();

  const [search, setSearch] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [isAddSubscriptionOpen, setIsAddSubscriptionOpen] = useState(false);

  // 1. Fetch Members List with search filter
  const {
    data: members = [],
    isLoading: isLoadingMembers,
  } = useQuery({
    queryKey: ['members', search],
    queryFn: () => memberService.listMembers(search),
  });

  // Automatically select the first member if none is selected
  React.useEffect(() => {
    if (!selectedMemberId && members.length > 0) {
      setSelectedMemberId(members[0].id);
    }
  }, [members, selectedMemberId]);

  // 2. Fetch Selected Member Details
  const {
    data: selectedMemberDetail = null,
    isLoading: isLoadingDetail,
    refetch: refetchDetail,
  } = useQuery({
    queryKey: ['member', selectedMemberId],
    queryFn: () => (selectedMemberId ? memberService.getMemberById(selectedMemberId) : null),
    enabled: !!selectedMemberId,
  });

  // 3. Mutation: Add Member
  const createMemberMutation = useMutation({
    mutationFn: (payload: MemberCreatePayload) => memberService.createMember(payload),
    onSuccess: (newMember) => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
      setSelectedMemberId(newMember.id);
      showSuccess(`Adhérent ${newMember.first_name} ${newMember.last_name} inscrit avec succès !`);
    },
    onError: (err) => {
      showError(getErrorMessage(err), "Erreur lors de l'inscription");
    },
  });

  // 4. Mutation: Add Subscription
  const createSubscriptionMutation = useMutation({
    mutationFn: (payload: SubscriptionCreatePayload) =>
      subscriptionService.createSubscription(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['member', selectedMemberId] });
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['members'] });
      showSuccess('Formule / Abonnement affecté avec succès !');
    },
    onError: (err) => {
      showError(getErrorMessage(err), "Erreur lors de l'ajout d'abonnement");
    },
  });

  // 5. Mutation: Delete Member
  const deleteMemberMutation = useMutation({
    mutationFn: (id: string) => memberService.deleteMember(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
      setSelectedMemberId(null);
    },
  });

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Top Header & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
            Gestion des <span className="text-red-500">Adhérents</span>
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Recherchez un membre, effectuez des check-ins et gérez les formules d'entraînement.
          </p>
        </div>

        {/* Search bar & prominent red '+' button */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-zinc-500" />
            <input
              type="text"
              placeholder="Rechercher nom, prénom, tél..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 pl-10 pr-4 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-all shadow-sm dark:shadow-none"
            />
          </div>

          {/* Prominent Red '+' Button */}
          <button
            onClick={() => setIsAddMemberOpen(true)}
            className="flex items-center justify-center gap-2 h-10 px-4 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-lg shadow-red-600/30 transition-all active:scale-95 shrink-0 cursor-pointer"
            title="Ajouter un nouvel adhérent"
          >
            <UserPlus className="w-4 h-4" />
            <span className="hidden md:inline">Ajouter</span>
          </button>
        </div>
      </div>

      {/* Main Workspace Split View: Left List, Right Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Simplified Member List (5 cols on lg) */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Liste des Adhérents ({members.length})
            </span>
          </div>


          <MemberList
            members={members}
            selectedMemberId={selectedMemberId}
            onSelectMember={(m: Member) => setSelectedMemberId(m.id)}
            isLoading={isLoadingMembers}
          />
        </div>

        {/* Right Column: Detailed Member Card (7 cols on lg) */}
        <div className="lg:col-span-7 sticky top-6">
          <MemberCard
            member={selectedMemberDetail}
            isLoading={isLoadingDetail}
            onOpenAddSubscription={() => setIsAddSubscriptionOpen(true)}
            onRefresh={() => {
              refetchDetail();
              queryClient.invalidateQueries({ queryKey: ['members'] });
            }}
            onDeleteMember={async (id) => {
              await deleteMemberMutation.mutateAsync(id);
            }}
          />
        </div>
      </div>

      {/* Add Member Modal */}
      <AddMemberModal
        isOpen={isAddMemberOpen}
        onClose={() => setIsAddMemberOpen(false)}
        onSubmit={async (payload) => {
          await createMemberMutation.mutateAsync(payload);
        }}
        isLoading={createMemberMutation.isPending}
      />

      {/* Add Subscription Modal */}
      <AddSubscriptionModal
        isOpen={isAddSubscriptionOpen}
        onClose={() => setIsAddSubscriptionOpen(false)}
        member={selectedMemberDetail}
        onSubmit={async (payload) => {
          await createSubscriptionMutation.mutateAsync(payload);
        }}
        isLoading={createSubscriptionMutation.isPending}
      />
    </div>
  );
};
