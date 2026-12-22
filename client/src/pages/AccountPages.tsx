import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, HelpCircle, Lock, Shield, Trash2, User as UserIcon } from 'lucide-react';
import type { LoginHistoryItem, SessionInfo } from '@meridian/shared';
import { useAuth } from '../contexts/AuthContext.js';
import { apiFetch } from '../lib/api.js';

export function ProfileSettingsPage({ initialTab = 'profile' }: { initialTab?: 'profile' | 'settings' }) {
  const { user, profile, updateProfile, refreshMe, logout } = useAuth();
  const [tab, setTab] = useState<'profile' | 'settings' | 'security'>(initialTab);

  // Profile fields
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [verifyToken, setVerifyToken] = useState(() => localStorage.getItem('meridian_pending_verify_token') || '');
  const [verifyMsg, setVerifyMsg] = useState('');

  // Settings fields
  const [theme, setTheme] = useState<'dark' | 'light'>(profile?.theme || 'dark');
  const [language, setLanguage] = useState<'fr' | 'en'>(profile?.language || 'fr');
  const [timezone, setTimezone] = useState(profile?.timezone || 'Europe/Paris');
  const [displayCurrency, setDisplayCurrency] = useState(profile?.displayCurrency || 'USD');
  const [textSize, setTextSize] = useState<'sm' | 'md' | 'lg'>(profile?.textSize || 'md');
  const [confirmOrders, setConfirmOrders] = useState(profile?.simulationPreferences?.confirmOrders ?? true);
  const [defaultLeverage, setDefaultLeverage] = useState(profile?.simulationPreferences?.defaultLeverage ?? 10);
  const [defaultRiskPct, setDefaultRiskPct] = useState(profile?.simulationPreferences?.defaultRiskPct ?? 1);
  const [savedMsg, setSavedMsg] = useState('');

  // Security fields
  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passMsg, setPassMsg] = useState('');
  const [sessions, setSessions] = useState<SessionInfo[]>([]);
  const [loginHist, setLoginHist] = useState<LoginHistoryItem[]>([]);
  const [deletePass, setDeletePass] = useState('');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!user) return;
    setFirstName(user.firstName);
    setLastName(user.lastName);
    if (profile) {
      setTheme(profile.theme);
      setLanguage(profile.language);
      setTimezone(profile.timezone);
      setDisplayCurrency(profile.displayCurrency);
      setTextSize(profile.textSize);
      setConfirmOrders(profile.simulationPreferences?.confirmOrders ?? true);
      setDefaultLeverage(profile.simulationPreferences?.defaultLeverage ?? 10);
      setDefaultRiskPct(profile.simulationPreferences?.defaultRiskPct ?? 1);
    }
    void apiFetch<SessionInfo[]>('/auth/sessions').then(setSessions).catch(() => {});
    void apiFetch<LoginHistoryItem[]>('/auth/login-history').then(setLoginHist).catch(() => {});
  }, [user, profile]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto panel rounded-2xl p-8 text-center space-y-3">
        <h1 className="text-xl font-bold">Profil &amp; Paramètres</h1>
        <p className="text-xs text-secondary">Connectez-vous pour gérer votre profil, vos préférences et vos sessions.</p>
        <Link to="/login" className="inline-block px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold">
          Se connecter
        </Link>
      </div>
    );
  }

  const saveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      firstName,
      lastName,
      theme,
      language,
      timezone,
      displayCurrency,
      textSize,
      simulationPreferences: {
        confirmOrders,
        defaultLeverage,
        defaultRiskPct,
      },
    });
    setSavedMsg('Préférences enregistrées.');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <UserIcon className="w-6 h-6 text-blue-400" />
            <span>{user.firstName} {user.lastName}</span>
          </h1>
          <div className="text-xs text-secondary flex items-center gap-2 mt-1">
            <span>{user.email}</span>
            {user.emailVerified ? (
              <span className="text-emerald-400 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Email vérifié</span>
            ) : (
              <span className="text-amber-400">Email non vérifié</span>
            )}
          </div>
        </div>

        <div className="flex gap-1.5 text-xs">
          {[
            { id: 'profile', label: 'Profil & Vérification' },
            { id: 'settings', label: 'Accessibilité & Simulation' },
            { id: 'security', label: 'Sécurité & Sessions' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3 py-1.5 rounded-lg border font-medium ${
                tab === t.id ? 'bg-blue-600 text-white border-blue-500' : 'panel text-secondary'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'profile' && (
        <div className="grid md:grid-cols-2 gap-6 text-xs">
          <form onSubmit={saveAll} className="panel rounded-xl p-5 space-y-3">
            <h2 className="font-bold text-sm">Informations personnelles</h2>
            <label className="block space-y-1">
              <span>Prénom</span>
              <input value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2" />
            </label>
            <label className="block space-y-1">
              <span>Nom</span>
              <input value={lastName} onChange={(e) => setLastName(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2" />
            </label>
            <div className="p-3 rounded-lg bg-[var(--bg-elevated)] space-y-1">
              <div>Niveau : <strong className="capitalize">{profile?.tradingLevel || 'Non défini'}</strong></div>
              <div>Parcours conseillé : <strong className="capitalize">{profile?.recommendedTrack || 'Débutant'}</strong></div>
              <Link to="/onboarding" className="text-blue-400 hover:underline inline-block mt-1">
                Modifier mes réponses de positionnement →
              </Link>
            </div>
            {savedMsg && <div className="text-emerald-400">{savedMsg}</div>}
            <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 text-white font-semibold">Enregistrer le profil</button>
          </form>

          <div className="panel rounded-xl p-5 space-y-3">
            <h2 className="font-bold text-sm">Vérification de l’adresse email</h2>
            {user.emailVerified ? (
              <div className="p-3 rounded-lg bg-emerald-500/15 text-emerald-300">Votre adresse email est vérifiée.</div>
            ) : (
              <div className="space-y-3">
                <button
                  onClick={async () => {
                    const res = await apiFetch<{ verificationToken: string }>('/auth/resend-verification', { method: 'POST' });
                    setVerifyToken(res.verificationToken);
                    setVerifyMsg('Jeton généré ci-dessous.');
                  }}
                  className="px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-medium"
                >
                  Générer un jeton de vérification
                </button>
                <input
                  value={verifyToken}
                  onChange={(e) => setVerifyToken(e.target.value)}
                  placeholder="Coller le jeton de vérification"
                  className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 font-mono-num"
                />
                <button
                  onClick={async () => {
                    try {
                      await apiFetch('/auth/verify-email', { method: 'POST', body: JSON.stringify({ token: verifyToken }) });
                      localStorage.removeItem('meridian_pending_verify_token');
                      await refreshMe();
                      setVerifyMsg('Email vérifié avec succès !');
                    } catch (err) {
                      setVerifyMsg(err instanceof Error ? err.message : 'Erreur');
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-semibold"
                >
                  Valider mon email
                </button>
                {verifyMsg && <div className="text-blue-300">{verifyMsg}</div>}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <form onSubmit={saveAll} className="panel rounded-xl p-6 space-y-4 text-xs">
          <h2 className="font-bold text-base">Accessibilité, Affichage &amp; Préférences du Simulateur</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <label className="space-y-1">
              <span>Thème visuel</span>
              <select value={theme} onChange={(e) => setTheme(e.target.value as 'dark' | 'light')} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2">
                <option value="dark">Mode Sombre Professionnel</option>
                <option value="light">Mode Clair</option>
              </select>
            </label>
            <label className="space-y-1">
              <span>Langue de l’interface</span>
              <select value={language} onChange={(e) => setLanguage(e.target.value as 'fr' | 'en')} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2">
                <option value="fr">Français (Principal)</option>
                <option value="en">English (Beta)</option>
              </select>
            </label>
            <label className="space-y-1">
              <span>Fuseau horaire</span>
              <select value={timezone} onChange={(e) => setTimezone(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2">
                <option value="Europe/Paris">Europe/Paris (CET)</option>
                <option value="UTC">UTC</option>
                <option value="America/New_York">America/New_York (EST)</option>
                <option value="Europe/London">Europe/London (GMT)</option>
                <option value="Asia/Tokyo">Asia/Tokyo (JST)</option>
              </select>
            </label>
            <label className="space-y-1">
              <span>Taille des textes</span>
              <select value={textSize} onChange={(e) => setTextSize(e.target.value as 'sm' | 'md' | 'lg')} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2">
                <option value="sm">Compacte</option>
                <option value="md">Standard</option>
                <option value="lg">Grande (Accessibilité)</option>
              </select>
            </label>
            <label className="space-y-1">
              <span>Devise d’affichage</span>
              <select value={displayCurrency} onChange={(e) => setDisplayCurrency(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2">
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </label>
            <label className="space-y-1">
              <span>Levier par défaut</span>
              <input type="number" min={1} max={30} value={defaultLeverage} onChange={(e) => setDefaultLeverage(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 font-mono-num" />
            </label>
            <label className="space-y-1">
              <span>Risque conseillé par trade (%)</span>
              <input type="number" step="0.25" min={0.25} max={5} value={defaultRiskPct} onChange={(e) => setDefaultRiskPct(Number(e.target.value))} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 font-mono-num" />
            </label>
            <label className="flex items-center gap-2 pt-5 cursor-pointer">
              <input type="checkbox" checked={confirmOrders} onChange={(e) => setConfirmOrders(e.target.checked)} />
              <span>Afficher confirmation avant chaque ordre</span>
            </label>
          </div>
          {savedMsg && <div className="text-emerald-400">{savedMsg}</div>}
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold">
            Enregistrer les paramètres
          </button>
        </form>
      )}

      {tab === 'security' && (
        <div className="space-y-6 text-xs">
          <div className="grid md:grid-cols-2 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await apiFetch('/auth/change-password', {
                    method: 'POST',
                    body: JSON.stringify({ currentPassword: curPass, newPassword: newPass }),
                  });
                  setPassMsg('Mot de passe modifié.');
                  setCurPass('');
                  setNewPass('');
                } catch (err) {
                  setPassMsg(err instanceof Error ? err.message : 'Erreur');
                }
              }}
              className="panel rounded-xl p-5 space-y-3"
            >
              <h2 className="font-bold text-sm flex items-center gap-1.5"><Lock className="w-4 h-4" /> Modifier le mot de passe</h2>
              <input type="password" required placeholder="Mot de passe actuel" value={curPass} onChange={(e) => setCurPass(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2" />
              <input type="password" required minLength={8} placeholder="Nouveau mot de passe (min 8 car.)" value={newPass} onChange={(e) => setNewPass(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2" />
              {passMsg && <div className="text-blue-300">{passMsg}</div>}
              <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 text-white font-semibold">Mettre à jour</button>
            </form>

            <div className="panel rounded-xl p-5 space-y-3 border-red-500/30">
              <h2 className="font-bold text-sm text-red-400 flex items-center gap-1.5"><Trash2 className="w-4 h-4" /> Suppression définitive du compte</h2>
              <p className="text-secondary">Cette action supprime irréversiblement votre profil, vos comptes virtuels, votre progression et votre journal.</p>
              <input type="password" placeholder="Confirmez votre mot de passe" value={deletePass} onChange={(e) => setDeletePass(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2" />
              <button
                onClick={async () => {
                  if (!window.confirm('Supprimer définitivement votre compte ?')) return;
                  await apiFetch('/auth/account', { method: 'DELETE', body: JSON.stringify({ password: deletePass }) });
                  await logout();
                }}
                className="px-4 py-2 rounded-xl bg-red-600 text-white font-semibold"
              >
                Supprimer mon compte
              </button>
            </div>
          </div>

          <div className="panel rounded-xl p-5 space-y-3">
            <h2 className="font-bold text-sm flex items-center gap-1.5"><Shield className="w-4 h-4 text-blue-400" /> Sessions actives</h2>
            {sessions.map((s) => (
              <div key={s.id} className="p-2.5 rounded-lg bg-[var(--bg-elevated)] flex items-center justify-between">
                <div>
                  <div className="font-semibold">
                    {s.ipAddress} {s.isCurrent && <span className="text-emerald-400">(Session actuelle)</span>}
                  </div>
                  <div className="text-muted text-[11px] truncate max-w-md">{s.userAgent}</div>
                </div>
                {!s.isCurrent && (
                  <button
                    onClick={async () => {
                      await apiFetch(`/auth/sessions/${s.id}`, { method: 'DELETE' });
                      setSessions((prev) => prev.filter((x) => x.id !== s.id));
                    }}
                    className="text-red-400 hover:underline"
                  >
                    Révoquer
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="panel rounded-xl p-5 space-y-2">
            <h2 className="font-bold text-sm">Historique des connexions</h2>
            <div className="space-y-1.5">
              {loginHist.map((h) => (
                <div key={h.id} className="flex justify-between p-2 rounded bg-[var(--bg-elevated)]">
                  <span>{new Date(h.createdAt).toLocaleString('fr-FR')} — {h.ipAddress}</span>
                  <span className={h.success ? 'text-emerald-400' : 'text-red-400'}>
                    {h.success ? 'Réussie' : `Échec (${h.reason || 'Erreur'})`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function SupportPage() {
  const { user } = useAuth();
  const [email, setEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('technique');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/analytics/support/tickets', {
      method: 'POST',
      body: JSON.stringify({ email: email || user?.email, subject, category, message }),
    });
    setSent(true);
    setSubject('');
    setMessage('');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="panel rounded-2xl p-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <HelpCircle className="w-6 h-6 text-blue-400" />
          <span>Centre d’Assistance &amp; Support</span>
        </h1>
        <p className="text-xs text-secondary mt-1">
          Une question sur un cours, une formule financière ou le comportement d’un flux de marché ? Contactez l’équipe pédagogique.
        </p>
      </div>

      <form onSubmit={submit} className="panel rounded-xl p-6 space-y-4 text-xs">
        {sent && (
          <div className="p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
            Votre ticket a été transmis aux administrateurs Meridian.
          </div>
        )}
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="space-y-1">
            <span>Votre email</span>
            <input type="email" required value={email || user?.email || ''} onChange={(e) => setEmail(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2" />
          </label>
          <label className="space-y-1">
            <span>Catégorie</span>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2">
              <option value="technique">Problème technique / Flux marché</option>
              <option value="pedagogie">Question pédagogique / Cours</option>
              <option value="simulation">Moteur de simulation</option>
              <option value="compte">Gestion de compte</option>
            </select>
          </label>
        </div>
        <label className="block space-y-1">
          <span>Sujet</span>
          <input required minLength={3} value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3 py-2" />
        </label>
        <label className="block space-y-1">
          <span>Description détaillée</span>
          <textarea required minLength={10} rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg p-3" />
        </label>
        <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold">
          Envoyer ma demande
        </button>
      </form>
    </div>
  );
}
