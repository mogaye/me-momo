import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Lock, Mail, User as UserIcon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.js';
import { apiFetch } from '../lib/api.js';
import type { MarketCategory } from '@meridian/shared';
import { BrandMark } from '../components/ui/Primitives.js';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de connexion.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-12 px-2">
      <div className="space-y-6">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <BrandMark variant="academy" />
            <span className="font-display font-semibold text-sm tracking-tight text-primary">Meridian</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-primary balance-text">
            Connexion à votre espace
          </h1>
          <p className="text-sm text-secondary leading-relaxed">
            Retrouvez vos formations, votre progression et vos comptes virtuels de simulation.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-300">{error}</div>
        )}

        <form onSubmit={onSubmit} className="space-y-4 pt-2 border-t border-[var(--border-subtle)]">
          <label className="block space-y-1.5 text-xs">
            <span className="text-secondary font-medium">Adresse email</span>
            <div className="flex items-center gap-2.5 bg-[var(--bg-panel)] border border-[var(--border-subtle)] focus-within:border-[var(--accent)] rounded-lg px-3 py-2.5 ui-transition">
              <Mail className="w-4 h-4 text-muted shrink-0" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nom@exemple.fr"
                className="bg-transparent flex-1 outline-none text-sm text-primary"
              />
            </div>
          </label>

          <label className="block space-y-1.5 text-xs">
            <span className="text-secondary font-medium">Mot de passe</span>
            <div className="flex items-center gap-2.5 bg-[var(--bg-panel)] border border-[var(--border-subtle)] focus-within:border-[var(--accent)] rounded-lg px-3 py-2.5 ui-transition">
              <Lock className="w-4 h-4 text-muted shrink-0" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="bg-transparent flex-1 outline-none text-sm text-primary"
              />
            </div>
          </label>

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm disabled:opacity-50 ui-transition"
          >
            {busy ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>

        <div className="flex items-center justify-between text-xs pt-4 border-t border-[var(--border-subtle)]">
          <Link to="/forgot-password" className="text-secondary hover:text-primary ui-transition">
            Mot de passe oublié ?
          </Link>
          <Link to="/register" className="text-blue-400 hover:text-blue-300 font-medium ui-transition">
            Créer un compte →
          </Link>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await register({ firstName, lastName, email, password });
      if (res.emailVerificationToken) {
        localStorage.setItem('meridian_pending_verify_token', res.emailVerificationToken);
      }
      navigate('/onboarding');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Inscription impossible.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-12 px-2">
      <div className="space-y-6">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <BrandMark variant="academy" />
            <span className="font-display font-semibold text-sm tracking-tight text-primary">Meridian</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-primary balance-text">
            Créer un compte Meridian
          </h1>
          <p className="text-sm text-secondary leading-relaxed">
            Accédez aux 10 modules de l’académie et démarrez avec 10 000 $ virtuels sur le simulateur.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-300">{error}</div>
        )}

        <form onSubmit={onSubmit} className="space-y-4 pt-2 border-t border-[var(--border-subtle)]">
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1.5 text-xs">
              <span className="text-secondary font-medium">Prénom</span>
              <div className="flex items-center gap-2 bg-[var(--bg-panel)] border border-[var(--border-subtle)] focus-within:border-[var(--accent)] rounded-lg px-3 py-2.5 ui-transition">
                <UserIcon className="w-3.5 h-3.5 text-muted shrink-0" />
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="bg-transparent flex-1 outline-none text-sm text-primary min-w-0"
                />
              </div>
            </label>
            <label className="block space-y-1.5 text-xs">
              <span className="text-secondary font-medium">Nom</span>
              <div className="flex items-center gap-2 bg-[var(--bg-panel)] border border-[var(--border-subtle)] focus-within:border-[var(--accent)] rounded-lg px-3 py-2.5 ui-transition">
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="bg-transparent flex-1 outline-none text-sm text-primary min-w-0"
                />
              </div>
            </label>
          </div>

          <label className="block space-y-1.5 text-xs">
            <span className="text-secondary font-medium">Adresse email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nom@exemple.fr"
              className="w-full bg-[var(--bg-panel)] border border-[var(--border-subtle)] focus:border-[var(--accent)] rounded-lg px-3 py-2.5 outline-none text-sm text-primary ui-transition"
            />
          </label>

          <label className="block space-y-1.5 text-xs">
            <span className="text-secondary font-medium">Mot de passe (8 caractères min.)</span>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-[var(--bg-panel)] border border-[var(--border-subtle)] focus:border-[var(--accent)] rounded-lg px-3 py-2.5 outline-none text-sm text-primary ui-transition"
            />
          </label>

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm disabled:opacity-50 ui-transition"
          >
            {busy ? 'Création…' : 'Créer mon compte'}
          </button>
        </form>

        <div className="text-xs text-secondary pt-4 border-t border-[var(--border-subtle)]">
          Déjà inscrit ?{' '}
          <Link to="/login" className="text-blue-400 hover:text-blue-300 font-medium ui-transition">
            Se connecter →
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
  const [error, setError] = useState('');

  const requestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await apiFetch<{ message: string; devResetToken?: string }>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setMsg(res.message);
      if (res.devResetToken) setResetToken(res.devResetToken);
      setStep('reset');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur.');
    }
  };

  const confirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token: resetToken, newPassword }),
      });
      setStep('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Réinitialisation impossible.');
    }
  };

  return (
    <div className="max-w-md mx-auto py-8">
      <div className="panel rounded-2xl p-6 space-y-4">
        <h1 className="text-xl font-bold">Réinitialisation du mot de passe</h1>
        {error && <div className="p-3 rounded-lg bg-red-500/15 text-red-300 text-xs">{error}</div>}
        {msg && <div className="p-3 rounded-lg bg-blue-500/15 text-blue-300 text-xs">{msg}</div>}

        {step === 'request' && (
          <form onSubmit={requestReset} className="space-y-3">
            <label className="block text-xs space-y-1">
              <span>Votre email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
              />
            </label>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold">
              Demander un jeton de réinitialisation
            </button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={confirmReset} className="space-y-3">
            <label className="block text-xs space-y-1">
              <span>Jeton de réinitialisation</span>
              <input
                type="text"
                required
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-xs font-mono-num"
              />
            </label>
            <label className="block text-xs space-y-1">
              <span>Nouveau mot de passe (min 8 caractères)</span>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
              />
            </label>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold">
              Valider le nouveau mot de passe
            </button>
          </form>
        )}

        {step === 'done' && (
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2 text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
              <span>Mot de passe mis à jour avec succès.</span>
            </div>
            <Link to="/login" className="block text-center py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-sm">
              Aller à la connexion
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export function OnboardingPage() {
  const { updateProfile, profile } = useAuth();
  const navigate = useNavigate();

  const [level, setLevel] = useState<'debutant' | 'intermediaire' | 'avance'>(profile?.tradingLevel || 'debutant');
  const [hasTraded, setHasTraded] = useState<boolean>(profile?.hasTradedBefore ?? false);
  const [markets, setMarkets] = useState<MarketCategory[]>(profile?.preferredMarkets || ['cryptomonnaies', 'forex']);
  const [goal, setGoal] = useState(profile?.learningGoal || 'Maîtriser le Swing trading et la gestion du risque');
  const [timeCommit, setTimeCommit] = useState(profile?.weeklyTimeCommitment || '3h - 5h par semaine');
  const [saving, setSaving] = useState(false);

  const toggleMarket = (m: MarketCategory) => {
    setMarkets((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({
        tradingLevel: level,
        hasTradedBefore: hasTraded,
        preferredMarkets: markets,
        learningGoal: goal,
        weeklyTimeCommitment: timeCommit,
        onboardingCompleted: true,
      });
      navigate('/paths');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-6">
      <form onSubmit={handleSubmit} className="panel rounded-2xl p-6 space-y-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
            Questionnaire de positionnement initial
          </span>
          <h1 className="text-2xl font-bold mt-1">Personnalisons votre parcours pédagogique</h1>
          <p className="text-xs text-secondary mt-1">
            Vos réponses permettent à Meridian de vous recommander les modules adaptés à votre profil.
          </p>
        </div>

        <div className="space-y-2">
          <div className="text-sm font-semibold">1. Quel est votre niveau actuel en trading ?</div>
          <div className="grid sm:grid-cols-3 gap-2">
            {[
              { id: 'debutant', label: 'Débutant (de zéro)' },
              { id: 'intermediaire', label: 'Intermédiaire' },
              { id: 'avance', label: 'Avancé' },
            ].map((opt) => (
              <button
                type="button"
                key={opt.id}
                onClick={() => setLevel(opt.id as typeof level)}
                className={`p-3 rounded-xl border text-xs font-medium text-left ${
                  level === opt.id ? 'border-blue-500 bg-blue-500/15 text-blue-300' : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-sm font-semibold">2. Avez-vous déjà effectué des transactions financières ?</div>
          <div className="flex gap-3">
            {[
              { val: false, label: 'Non, jamais' },
              { val: true, label: 'Oui, déjà pratiqué' },
            ].map((opt) => (
              <button
                type="button"
                key={String(opt.val)}
                onClick={() => setHasTraded(opt.val)}
                className={`px-4 py-2 rounded-xl border text-xs font-medium ${
                  hasTraded === opt.val ? 'border-blue-500 bg-blue-500/15 text-blue-300' : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-sm font-semibold">3. Quels marchés souhaitez-vous apprendre en priorité ?</div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'forex', label: 'Forex (Devises)' },
              { id: 'actions', label: 'Actions' },
              { id: 'indices', label: 'Indices' },
              { id: 'matieres_premieres', label: 'Matières premières' },
              { id: 'cryptomonnaies', label: 'Cryptomonnaies' },
            ].map((m) => (
              <button
                type="button"
                key={m.id}
                onClick={() => toggleMarket(m.id as MarketCategory)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium ${
                  markets.includes(m.id as MarketCategory)
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5 text-sm">
            <span className="font-semibold">4. Quel est votre objectif principal ?</span>
            <select
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs"
            >
              <option>Comprendre les bases des marchés financiers</option>
              <option>Maîtriser le Swing trading et la gestion du risque</option>
              <option>Développer une routine Day trading disciplinée</option>
              <option>Backtester et automatiser des stratégies quantitatives</option>
            </select>
          </label>

          <label className="block space-y-1.5 text-sm">
            <span className="font-semibold">5. Temps consacré par semaine ?</span>
            <select
              value={timeCommit}
              onChange={(e) => setTimeCommit(e.target.value)}
              className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs"
            >
              <option>1h - 2h par semaine</option>
              <option>3h - 5h par semaine</option>
              <option>6h - 10h par semaine</option>
              <option>10h+ par semaine</option>
            </select>
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm"
        >
          {saving ? 'Enregistrement…' : 'Découvrir mon parcours recommandé'}
        </button>
      </form>
    </div>
  );
}
