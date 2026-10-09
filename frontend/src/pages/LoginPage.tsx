import React, { useState } from 'react';
import { Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '../context/NavigationContext';
import { useToast } from '../context/ToastContext';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { getErrorMessage } from '../services/api';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { navigate } = useNavigation();
  const { showSuccess, showError } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      showError('Veuillez renseigner vos identifiants.');
      return;
    }

    setIsLoading(true);
    try {
      await login({ email: email.trim(), password });
      showSuccess('Connexion réussie. Bienvenue sur ENERGY GYM !');
      navigate('/members');
    } catch (err: unknown) {
      showError(getErrorMessage(err), 'Erreur de connexion');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 bg-zinc-950 overflow-hidden">
      {/* Decorative background glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-red-900/10 rounded-full blur-3xl pointer-events-none" />

      {/* Login Card */}
      <div className="relative w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-900/90 backdrop-blur-2xl p-8 sm:p-10 shadow-2xl shadow-black/80 flex flex-col items-center">
        {/* Brand Logo */}
        <div className="relative flex items-center justify-center mb-6">
          <div className="w-20 h-20 rounded-2xl bg-zinc-950 p-2.5 border border-zinc-800 shadow-xl flex items-center justify-center">
            <img
              src="/image.png"
              alt="ENERGY GYM"
              className="w-full h-full object-contain rounded-xl"
            />
          </div>
        </div>

        <h1 className="text-2xl font-black text-white tracking-tight text-center">
          ENERGY <span className="text-red-500">GYM</span> MANAGER
        </h1>
        <p className="text-xs text-zinc-400 mt-1.5 text-center max-w-xs">
          Portail sécurisé d'administration et de gestion de votre salle de sport.
        </p>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4 mt-8">
          <Input
            label="Identifiant Email"
            type="email"
            placeholder="admin@energygym.com"
            icon={<Mail className="w-4 h-4" />}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />


          <Input
            label="Mot de Passe"
            type="password"
            placeholder="••••••••••••"
            icon={<Lock className="w-4 h-4" />}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              className="w-full py-3 text-sm shadow-xl shadow-red-600/25"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Se Connecter</span>
            </Button>
          </div>
        </form>

        <div className="mt-8 pt-6 border-t border-zinc-800/80 w-full text-center">
          <span className="text-[11px] text-zinc-500">
            Accès réservé exclusivement aux gérants autorisés.
          </span>
        </div>
      </div>
    </div>
  );
};
