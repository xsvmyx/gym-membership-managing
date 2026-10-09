import React, { useState } from 'react';
import { CreditCard, Sparkles, Hash } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import type { Member, SubscriptionCreatePayload } from '../../types';

interface AddSubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  member?: Member | null;
  membersList?: Member[];
  onSubmit: (payload: SubscriptionCreatePayload) => Promise<void>;
  isLoading?: boolean;
}

const PRESET_PLANS = [
  { name: 'Pass 10 Séances', sessions: 10, unlimited: false },
  { name: 'Pass 20 Séances', sessions: 20, unlimited: false },
  { name: 'Pass 30 Séances', sessions: 30, unlimited: false },
  { name: 'Abonnement Mensuel Illimité', sessions: null, unlimited: true },
  { name: 'Abonnement Annuel Illimité', sessions: null, unlimited: true },
];

export const AddSubscriptionModal: React.FC<AddSubscriptionModalProps> = ({
  isOpen,
  onClose,
  member,
  membersList = [],
  onSubmit,
  isLoading = false,
}) => {
  const [selectedMemberId, setSelectedMemberId] = useState<string>(member?.id || '');
  const [selectedPreset, setSelectedPreset] = useState<string>(PRESET_PLANS[0].name);
  const [isUnlimited, setIsUnlimited] = useState<boolean>(false);
  const [totalSessions, setTotalSessions] = useState<number>(10);
  const [error, setError] = useState<string | null>(null);


  // Keep member selection synced
  React.useEffect(() => {
    if (member?.id) {
      setSelectedMemberId(member.id);
    } else if (membersList.length > 0 && !selectedMemberId) {
      setSelectedMemberId(membersList[0].id);
    }
  }, [member, membersList, selectedMemberId]);

  const handleSelectPreset = (planName: string) => {
    setSelectedPreset(planName);
    const plan = PRESET_PLANS.find((p) => p.name === planName);
    if (plan) {
      setIsUnlimited(plan.unlimited);
      if (plan.sessions) setTotalSessions(plan.sessions);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const targetMemberId = member?.id || selectedMemberId;
    if (!targetMemberId) {
      setError('Veuillez sélectionner un membre.');
      return;
    }

    const planType = selectedPreset;
    if (!planType) {
      setError('Veuillez indiquer le type de formule.');
      return;
    }


    try {
      await onSubmit({
        member_id: targetMemberId,
        plan_type: planType,
        total_sessions: isUnlimited ? null : Number(totalSessions),
        remaining_sessions: isUnlimited ? 0 : Number(totalSessions),
        purchase_date: new Date().toISOString(),
        is_active: true,
      });
      onClose();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Erreur lors de l'attribution de l'abonnement.");
      }
    }
  };

  const effectiveMember = member || membersList.find((m) => m.id === selectedMemberId);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Attribuer un Abonnement"
      description={
        effectiveMember
          ? `Adhérent : ${effectiveMember.first_name} ${effectiveMember.last_name}`
          : 'Sélectionnez un adhérent pour lui affecter une formule ou un carnet de séances.'
      }
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* If member is not pre-fixed, show member select dropdown */}
        {!member && membersList.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Adhérent *
            </label>
            <select
              value={selectedMemberId}
              onChange={(e) => setSelectedMemberId(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900/80 px-4 py-2.5 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500"
              required
            >
              <option value="" disabled>
                Sélectionner un adhérent...
              </option>
              {membersList.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.first_name} {m.last_name} ({m.phone})
                </option>
              ))}
            </select>
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-red-950/50 border border-red-800/80 p-3 text-xs text-red-200">
            {error}
          </div>
        )}

        {/* Preset Plan Pills */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Formule / Carnet *
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PRESET_PLANS.map((plan) => {
              const isSelected = selectedPreset === plan.name;
              return (
                <button
                  type="button"
                  key={plan.name}
                  onClick={() => handleSelectPreset(plan.name)}
                  className={`flex items-center justify-between p-3 rounded-xl border text-left text-xs font-medium transition-all cursor-pointer ${
                    isSelected
                      ? 'border-red-500 bg-red-600/15 text-white shadow-md shadow-red-950/40'
                      : 'border-zinc-800 bg-zinc-900/60 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/60'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <CreditCard className={`w-3.5 h-3.5 ${isSelected ? 'text-red-500' : 'text-zinc-500'}`} />
                    {plan.name}
                  </span>
                  {plan.unlimited ? (
                    <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  ) : (
                    <span className="font-mono text-zinc-400">{plan.sessions} séances</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Sessions Count if applicable */}
        {!isUnlimited && (
          <Input
            label="Nombre Total de Séances"
            type="number"
            min="1"
            max="365"
            icon={<Hash className="w-4 h-4" />}
            value={totalSessions}
            onChange={(e) => setTotalSessions(parseInt(e.target.value) || 1)}
            required
          />
        )}

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
          <Button type="button" variant="ghost" onClick={onClose} disabled={isLoading}>
            Annuler
          </Button>
          <Button type="submit" variant="primary" isLoading={isLoading}>
            Valider l'Abonnement
          </Button>
        </div>
      </form>
    </Modal>
  );
};
