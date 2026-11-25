import { useState } from 'react';
import { formatBanglaIndex } from '../../engine/dnaAnalyzer';
import type { ConceptDifficultyContent } from '../../types/adaptiveNotes';

interface InteractiveBiologyDiagramProps {
  spec: ConceptDifficultyContent['diagramSpec'];
}

export function InteractiveBiologyDiagram({ spec }: InteractiveBiologyDiagramProps) {
  const [selectedPartId, setSelectedPartId] = useState<string>(spec.parts[0]?.id ?? '');
  const [conditionMode, setConditionMode] = useState<'normal' | 'active'>('normal');

  const activePart = spec.parts.find((p) => p.id === selectedPartId) ?? spec.parts[0];

  const isBohr = spec.type === 'bohr_effect';

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h4 className="text-base font-semibold text-slate-900">{spec.title}</h4>
          <p className="text-xs text-slate-600 mt-0.5">{spec.caption}</p>
        </div>

        <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg" role="group" aria-label="শারীরবৃত্তীয় অবস্থা নির্বাচন">
          <button
            type="button"
            onClick={() => setConditionMode('normal')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              conditionMode === 'normal'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {isBohr ? 'বিশ্রাম অবস্থা (pH ৭.৪)' : 'স্বাভাবিক ছাঁকন'}
          </button>
          <button
            type="button"
            onClick={() => setConditionMode('active')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              conditionMode === 'active'
                ? 'bg-white text-teal-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {isBohr ? 'ব্যায়াম অবস্থা (CO₂ বেশি, pH ৭.২)' : 'পানিশূন্যতা (ADH সক্রিয়)'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5 items-center">
        {/* Interactive Diagram Stage */}
        <div className="lg:col-span-7 bg-[#F7F9F8] rounded-lg p-4 border border-slate-200/80">
          {isBohr ? (
            <svg
              viewBox="0 0 520 230"
              className="w-full h-auto"
              role="img"
              aria-label="বোর প্রভাবের রক্তকৈশিক ও টিস্যু ডায়াগ্রাম"
            >
              {/* Capillary Wall */}
              <rect
                x="20"
                y="40"
                width="310"
                height="150"
                rx="16"
                fill={conditionMode === 'active' ? '#FEF2F2' : '#F0F9FF'}
                stroke="#CBD5E1"
                strokeWidth="2"
              />
              <text x="34" y="64" fontSize="12" fill="#475569" fontWeight="600">
                রক্তকৈশিক নালী ({conditionMode === 'active' ? 'উচ্চ CO₂ · pH ৭.২' : 'স্বাভাবিক pH ৭.৪'})
              </text>

              {/* Red Blood Cell */}
              <ellipse
                cx="185"
                cy="122"
                rx="78"
                ry="42"
                fill="#DC2626"
                opacity="0.14"
                stroke="#DC2626"
                strokeWidth="2"
              />
              <text x="185" y="114" textAnchor="middle" fontSize="12" fill="#991B1B" fontWeight="600">
                RBC (কার্বনিক অ্যানহাইড্রেজ)
              </text>
              <text x="185" y="135" textAnchor="middle" fontSize="11" fill="#7F1D1D">
                {conditionMode === 'active' ? 'HbO₂ → Hb + ৪O₂ (দ্রুত বিয়োজন)' : 'HbO₂ (ধীর ও স্থিতিশীল বিয়োজন)'}
              </text>

              {/* Active Tissue Block */}
              <rect
                x="365"
                y="45"
                width="135"
                height="140"
                rx="14"
                fill={conditionMode === 'active' ? '#FFFBEB' : '#F8FAFC'}
                stroke={conditionMode === 'active' ? '#D97706' : '#94A3B8'}
                strokeWidth="2"
              />
              <text x="432" y="88" textAnchor="middle" fontSize="13" fill="#0F172A" fontWeight="600">
                সক্রিয় পেশি টিস্যু
              </text>
              <text x="432" y="112" textAnchor="middle" fontSize="11" fill="#475569">
                {conditionMode === 'active' ? 'CO₂ উৎপাদন: অতি উচ্চ' : 'CO₂ উৎপাদন: স্বাভাবিক'}
              </text>
              <text x="432" y="134" textAnchor="middle" fontSize="11" fill="#0D6E6E" fontWeight="600">
                {conditionMode === 'active' ? 'O₂ গ্রহণ: +৮০% বেশি' : 'O₂ গ্রহণ: স্বাভাবিক'}
              </text>

              {/* Arrows between Capillary and Tissue */}
              <line x1="270" y1="98" x2="358" y2="98" stroke="#0D6E6E" strokeWidth="2.5" strokeDasharray={conditionMode === 'active' ? 'none' : '4 3'} />
              <polygon points="362,98 352,93 352,103" fill="#0D6E6E" />
              <text x="315" y="90" textAnchor="middle" fontSize="11" fill="#0D6E6E" fontWeight="600">
                O₂ সরবরাহ
              </text>

              <line x1="362" y1="148" x2="274" y2="148" stroke="#B45309" strokeWidth={conditionMode === 'active' ? '3' : '1.8'} />
              <polygon points="268,148 278,143 278,153" fill="#B45309" />
              <text x="315" y="166" textAnchor="middle" fontSize="11" fill="#B45309" fontWeight="600">
                CO₂ প্রবেশ
              </text>
            </svg>
          ) : (
            <svg
              viewBox="0 0 520 230"
              className="w-full h-auto"
              role="img"
              aria-label="নেফ্রনের ছাঁকন ও পুনঃশোষণ ডায়াগ্রাম"
            >
              {/* Bowman's Capsule */}
              <path
                d="M 55 55 C 25 55, 25 130, 65 130 C 95 130, 105 100, 105 90"
                fill="none"
                stroke="#0D6E6E"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <circle cx="68" cy="92" r="20" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
              <text x="68" y="96" textAnchor="middle" fontSize="10" fill="#991B1B" fontWeight="600">
                গ্লোমেরুলাস
              </text>

              {/* PCT */}
              <path
                d="M 105 90 Q 150 48, 195 85 T 250 90"
                fill="none"
                stroke="#0284C7"
                strokeWidth="9"
                strokeLinecap="round"
              />
              <text x="178" y="54" textAnchor="middle" fontSize="11" fill="#0369A1" fontWeight="600">
                PCT (১০০% গ্লুকোজ শোষণ)
              </text>

              {/* Loop of Henle */}
              <path
                d="M 250 90 L 250 185 C 250 205, 310 205, 310 185 L 310 85"
                fill="none"
                stroke="#D97706"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <text x="280" y="218" textAnchor="middle" fontSize="11" fill="#B45309" fontWeight="600">
                হেনলির লুপ
              </text>

              {/* DCT & Collecting Duct */}
              <path
                d="M 310 85 Q 355 55, 405 82 L 425 82 L 425 198"
                fill="none"
                stroke={conditionMode === 'active' ? '#0D6E6E' : '#475569'}
                strokeWidth={conditionMode === 'active' ? '10' : '8'}
                strokeLinecap="round"
              />
              <text x="385" y="54" textAnchor="middle" fontSize="11" fill="#0F172A" fontWeight="600">
                DCT ও সংগ্রাহক নালী
              </text>
              <text x="456" y="140" textAnchor="middle" fontSize="10" fill="#0D6E6E" fontWeight="600">
                {conditionMode === 'active' ? 'ADH: বেশি পানি শোষণ' : 'স্বাভাবিক মূত্র প্রবাহ'}
              </text>
            </svg>
          )}
        </div>

        {/* Clickable Parts Selector & Detail */}
        <div className="lg:col-span-5 space-y-3">
          <p className="text-xs font-medium text-slate-500">অংশ নির্বাচন করে ভূমিকা দেখো:</p>
          <div className="grid grid-cols-1 gap-2">
            {spec.parts.map((part, index) => {
              const isSelected = part.id === activePart?.id;
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => setSelectedPartId(part.id)}
                  className={`text-left px-3.5 py-2.5 rounded-lg border text-sm transition-colors ${
                    isSelected
                      ? 'border-teal-700 bg-teal-50/70 text-teal-950 font-medium'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <span className="text-xs font-medium text-slate-500 mr-2 tabular-nums">
                    {formatBanglaIndex(index + 1)}.
                  </span>
                  {part.label}
                </button>
              );
            })}
          </div>

          {activePart && (
            <div className="p-4 rounded-lg bg-[#F7F9F8] border border-slate-200 text-sm">
              <p className="font-semibold text-slate-900 mb-1">{activePart.label}</p>
              <p className="text-slate-700 leading-relaxed">{activePart.role}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
