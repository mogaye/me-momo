import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  Highlighter,
  Trash2,
} from 'lucide-react';
import type {
  AcademyTrackLevel,
  LessonCaseStudy,
  LessonComprehensionQuestion,
  LessonFormula,
  LessonHighlight,
  LessonMasteryStatus,
  LessonTable,
} from '@meridian/shared';

export const TRACK_LEVEL_ORDER: Array<{ key: AcademyTrackLevel; label: string; shortLabel: string }> = [
  { key: 'debutant_absolu', label: '1. Débutant absolu', shortLabel: 'Déb. absolu' },
  { key: 'debutant_confirme', label: '2. Débutant confirmé', shortLabel: 'Déb. confirmé' },
  { key: 'intermediaire', label: '3. Intermédiaire', shortLabel: 'Intermédiaire' },
  { key: 'intermediaire_avance', label: '4. Intermédiaire avancé', shortLabel: 'Inter. avancé' },
  { key: 'avance', label: '5. Avancé', shortLabel: 'Avancé' },
  { key: 'expert', label: '6. Expert', shortLabel: 'Expert' },
];

export const MASTERY_META: Record<LessonMasteryStatus, { label: string; colorClass: string }> = {
  non_commence: { label: 'Non commencé', colorClass: 'text-muted' },
  en_cours: { label: 'En cours', colorClass: 'text-blue-400' },
  en_bonne_voie: { label: 'En bonne voie', colorClass: 'text-amber-400' },
  a_revoir: { label: 'À revoir', colorClass: 'text-red-400' },
  maitrise: { label: 'Maîtrisé', colorClass: 'text-emerald-400' },
};

export function FormulaCard({ formula }: { formula: LessonFormula }) {
  return (
    <div className="panel-elevated rounded-xl p-5 space-y-3">
      <div className="text-xs font-semibold uppercase tracking-wider text-blue-400">
        {formula.title}
      </div>
      <div className="rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)] px-4 py-3 text-sm sm:text-base font-mono-num font-bold text-primary overflow-x-auto">
        {formula.expression}
      </div>

      {formula.variables.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-muted">
                <th className="py-1.5 pr-3 font-medium">Variable</th>
                <th className="py-1.5 pr-3 font-medium">Signification</th>
                <th className="py-1.5 font-medium">Unité</th>
              </tr>
            </thead>
            <tbody>
              {formula.variables.map((v, i) => (
                <tr key={i} className="border-b border-[var(--border-subtle)]/50">
                  <td className="py-1.5 pr-3 font-mono-num font-semibold text-blue-400">{v.symbol}</td>
                  <td className="py-1.5 pr-3 text-secondary">{v.meaning}</td>
                  <td className="py-1.5 text-muted">{v.unit ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {formula.workedExample.length > 0 && (
        <div className="rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)] p-3.5 space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-400 mb-1">
            Calcul détaillé
          </div>
          {formula.workedExample.map((line, i) => (
            <div key={i} className="text-xs font-mono-num text-secondary leading-relaxed">
              {line}
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-secondary leading-relaxed">
        <strong className="text-primary">Interprétation :</strong> {formula.interpretation}
      </p>

      {formula.pitfalls.length > 0 && (
        <div className="text-xs text-amber-300/90 space-y-1 pt-1">
          <div className="font-semibold">Erreurs de calcul fréquentes :</div>
          <ul className="space-y-0.5 text-secondary">
            {formula.pitfalls.map((p, i) => (
              <li key={i}>• {p}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function TableCard({ table }: { table: LessonTable }) {
  return (
    <div className="panel-elevated rounded-xl p-5 space-y-2.5">
      <h4 className="text-sm font-semibold text-primary">{table.title}</h4>
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] text-muted">
              {table.headers.map((h, i) => (
                <th key={i} className="py-2 pr-4 font-semibold whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rIdx) => (
              <tr key={rIdx} className="border-b border-[var(--border-subtle)]/50">
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`py-2 pr-4 leading-relaxed ${cIdx === 0 ? 'font-medium text-primary' : 'text-secondary'}`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.caption && <p className="text-[11px] text-muted">{table.caption}</p>}
    </div>
  );
}

export function CaseStudyCard({ caseStudy }: { caseStudy: LessonCaseStudy }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="panel-elevated rounded-xl p-5 space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-base font-bold text-primary">{caseStudy.title}</h3>
        {caseStudy.isFictional && (
          <span className="text-[11px] text-amber-400">Données fictives pédagogiques</span>
        )}
      </div>
      <p className="text-sm text-secondary leading-relaxed">{caseStudy.context}</p>
      <ul className="rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)] p-3.5 space-y-1 text-xs font-mono-num text-secondary">
        {caseStudy.data.map((d, i) => (
          <li key={i}>• {d}</li>
        ))}
      </ul>
      <div className="text-sm font-semibold text-primary pt-1">{caseStudy.question}</div>
      <div className="space-y-1.5">
        {caseStudy.options.map((opt, idx) => (
          <button
            key={idx}
            onClick={() => setSelected(idx)}
            className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs transition ${
              selected === idx
                ? 'border-blue-500 bg-blue-500/10 text-primary'
                : 'border-[var(--border-subtle)] bg-[var(--bg-app)] text-secondary hover:text-primary'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
      <button
        onClick={() => setRevealed((v) => !v)}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
      >
        <Eye className="w-3.5 h-3.5" />
        <span>{revealed ? 'Masquer l’analyse corrigée' : 'Voir le raisonnement complet'}</span>
      </button>
      {revealed && (
        <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-4 space-y-1.5 text-xs text-secondary">
          <div className="font-semibold text-emerald-400">Analyse attendue :</div>
          {caseStudy.expectedReasoning.map((line, i) => (
            <p key={i} className="leading-relaxed">
              {i + 1}. {line}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

export function OpenQuestionsCard({
  questions,
  answers,
  onChangeAnswer,
}: {
  questions: LessonComprehensionQuestion[];
  answers: Record<string, string>;
  onChangeAnswer: (qId: string, val: string) => void;
}) {
  const [revealedMap, setRevealedMap] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-4">
      {questions.map((q, idx) => {
        const isOpen = Boolean(revealedMap[q.id]);
        return (
          <div key={q.id} className="panel-elevated rounded-xl p-4 space-y-2.5">
            <div className="text-sm font-semibold text-primary">
              {idx + 1}. {q.question}
            </div>
            <textarea
              rows={2}
              value={answers[q.id] ?? ''}
              onChange={(e) => onChangeAnswer(q.id, e.target.value)}
              placeholder="Formulez votre réponse avec vos propres mots avant de consulter le corrigé…"
              className="w-full rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)] px-3 py-2 text-xs text-primary outline-none focus:border-blue-500"
            />
            <button
              onClick={() => setRevealedMap((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:underline"
            >
              {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              <span>{isOpen ? 'Masquer la réponse modèle' : 'Comparer avec la réponse modèle'}</span>
            </button>
            {isOpen && (
              <div className="rounded-lg bg-[var(--bg-app)] border border-emerald-500/30 p-3 text-xs text-secondary leading-relaxed">
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-400 mb-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Réponse modèle :
                </span>
                <p>{q.modelAnswer}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

const HIGHLIGHT_STYLES: Record<LessonHighlight['color'], string> = {
  amber: 'border-amber-500/40 bg-amber-500/10',
  emerald: 'border-emerald-500/40 bg-emerald-500/10',
  blue: 'border-blue-500/40 bg-blue-500/10',
};

export function HighlightsPanel({
  highlights,
  onRemove,
}: {
  highlights: LessonHighlight[];
  onRemove: (id: string) => void;
}) {
  if (!highlights || highlights.length === 0) return null;

  return (
    <div className="panel rounded-xl p-4 space-y-2.5">
      <div className="flex items-center justify-between text-xs font-semibold text-primary">
        <span className="inline-flex items-center gap-1.5">
          <Highlighter className="w-3.5 h-3.5 text-amber-400" />
          Passages surlignés ({highlights.length})
        </span>
      </div>
      <div className="space-y-2">
        {highlights.map((h) => (
          <div
            key={h.id}
            className={`rounded-lg border p-2.5 text-xs flex items-start justify-between gap-2 ${HIGHLIGHT_STYLES[h.color]}`}
          >
            <p className="text-primary leading-relaxed">« {h.text} »</p>
            <button
              onClick={() => onRemove(h.id)}
              className="text-muted hover:text-red-400 shrink-0"
              title="Supprimer ce surlignage"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
