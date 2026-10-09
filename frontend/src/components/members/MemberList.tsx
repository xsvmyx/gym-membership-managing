import React from 'react';
import { Phone, ChevronRight, UserCheck } from 'lucide-react';
import type { Member } from '../../types';
import { Badge } from '../ui/Badge';


interface MemberListProps {
  members: Member[];
  selectedMemberId: string | null;
  onSelectMember: (member: Member) => void;
  isLoading?: boolean;
}

export const MemberList: React.FC<MemberListProps> = ({
  members,
  selectedMemberId,
  onSelectMember,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="flex flex-col gap-2.5 w-full">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="h-16 w-full animate-pulse rounded-2xl bg-zinc-200/60 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/60"
          />
        ))}
      </div>
    );
  }

  if (members.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-900/20 shadow-sm dark:shadow-none">
        <UserCheck className="w-12 h-12 text-zinc-400 dark:text-zinc-600 mb-3" />
        <h3 className="text-base font-semibold text-zinc-800 dark:text-zinc-300">Aucun adhérent trouvé</h3>
        <p className="text-xs text-zinc-500 max-w-xs mt-1">
          Aucun membre ne correspond à votre recherche ou aucun membre n'est encore inscrit.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2.5 w-full">
      {members.map((member) => {
        const isSelected = selectedMemberId === member.id;
        const initials = `${member.first_name?.[0] || ''}${member.last_name?.[0] || ''}`.toUpperCase();

        return (
          <div
            key={member.id}
            onClick={() => onSelectMember(member)}
            className={`group relative flex items-center justify-between p-3.5 sm:p-4 rounded-2xl border transition-all duration-200 cursor-pointer select-none ${
              isSelected
                ? 'border-red-500 bg-red-50/80 dark:bg-red-600/10 shadow-md dark:shadow-lg shadow-red-500/10 dark:shadow-red-950/30'
                : 'border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/50 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 hover:border-zinc-300 dark:hover:border-zinc-700/80 shadow-sm dark:shadow-none'
            }`}
          >
            {/* Left Info: Avatar + Full Name + Phone */}
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl font-bold text-sm tracking-wider transition-all shrink-0 ${
                  isSelected
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/40'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 group-hover:bg-zinc-200 dark:group-hover:bg-zinc-700 group-hover:text-zinc-900 dark:group-hover:text-white'
                }`}
              >
                {initials || 'GYM'}
              </div>

              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 group-hover:text-red-600 dark:group-hover:text-white truncate">
                    {member.first_name} {member.last_name}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  <Phone className="w-3 h-3 text-zinc-400 dark:text-zinc-500 shrink-0" />
                  <span className="font-mono text-zinc-600 dark:text-zinc-400 truncate">{member.phone}</span>
                </div>
              </div>
            </div>

            {/* Right: Badge & Chevron */}
            <div className="flex items-center gap-3 shrink-0">
              <Badge variant="neutral" size="sm">
                Inscrit
              </Badge>
              <ChevronRight
                className={`w-4 h-4 transition-transform group-hover:translate-x-1 ${
                  isSelected ? 'text-red-500' : 'text-zinc-400 dark:text-zinc-600 group-hover:text-zinc-700 dark:group-hover:text-zinc-300'
                }`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

