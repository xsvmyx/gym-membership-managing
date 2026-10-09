import React, { useState } from 'react';
import { Camera, Pencil, User, Phone, Calendar } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import type { MemberCreatePayload } from '../../types';


interface AddMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: MemberCreatePayload) => Promise<void>;
  isLoading?: boolean;
}

export const AddMemberModal: React.FC<AddMemberModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isLoading = false,
}) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!firstName.trim() || !lastName.trim() || !phone.trim()) {
      setError('Veuillez remplir le nom, prénom et le numéro de téléphone.');
      return;
    }

    try {
      await onSubmit({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        phone: phone.trim(),
        birth_date: birthDate || null,
        registration_date: new Date().toISOString().split('T')[0],
      });
      // Reset form
      setFirstName('');
      setLastName('');
      setPhone('');
      setBirthDate('');
      setPreviewImage(null);
      onClose();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Erreur lors de l'enregistrement du membre.");
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Nouveau Membre"
      description="Inscrire un nouvel adhérent au club de sport."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* Member Avatar with edit pencil */}
        <div className="flex flex-col items-center justify-center gap-2">
          <div className="relative group">
            <div className="w-24 h-24 rounded-full bg-zinc-800 border-2 border-dashed border-zinc-700 flex items-center justify-center overflow-hidden transition-all group-hover:border-red-500">
              {previewImage ? (
                <img src={previewImage} alt="Aperçu" className="w-full h-full object-cover" />
              ) : (
                <User className="w-10 h-10 text-zinc-500" />
              )}
            </div>

            {/* Hidden file input */}
            <input
              type="file"
              id="member-avatar-upload"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />

            {/* Pencil edit icon overlay */}
            <label
              htmlFor="member-avatar-upload"
              className="absolute bottom-0 right-0 p-2 rounded-full bg-red-600 text-white shadow-lg cursor-pointer hover:bg-red-700 transition-all hover:scale-110 border-2 border-zinc-900"
              title="Ajouter une photo"
            >
              {previewImage ? <Pencil className="w-3.5 h-3.5" /> : <Camera className="w-3.5 h-3.5" />}
            </label>
          </div>
          <span className="text-[11px] text-zinc-400">Photo de profil (optionnelle)</span>
        </div>

        {error && (
          <div className="rounded-xl bg-red-950/50 border border-red-800/80 p-3 text-xs text-red-200">
            {error}
          </div>
        )}

        {/* Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Prénom *"
            placeholder="ex: Alexandre"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
          />
          <Input
            label="Nom *"
            placeholder="ex: Benali"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
          />
        </div>

        <Input
          label="Numéro de Téléphone *"
          placeholder="ex: 06 12 34 56 78"
          icon={<Phone className="w-4 h-4" />}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />

        <Input
          label="Date de Naissance"
          type="date"
          icon={<Calendar className="w-4 h-4" />}
          value={birthDate}
          onChange={(e) => setBirthDate(e.target.value)}
        />

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
          <Button type="button" variant="ghost" onClick={onClose} disabled={isLoading}>
            Annuler
          </Button>
          <Button type="submit" variant="primary" isLoading={isLoading}>
            Enregistrer le Membre
          </Button>
        </div>
      </form>
    </Modal>
  );
};
