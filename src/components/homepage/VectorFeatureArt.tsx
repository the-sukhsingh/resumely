import type { ReactNode } from 'react';

type Props = { name: string };

function Sheet({ x = 74, y = 24, width = 182, height = 128, children }: {
  x?: number; y?: number; width?: number; height?: number; children?: ReactNode;
}) {
  return <g><rect x={x} y={y + 3} width={width} height={height} rx="12" className="art-shadow" />
    <rect x={x} y={y} width={width} height={height} rx="12" className="art-paper art-outline" />{children}</g>;
}

function Rules({ x = 91, y = 80, width = 142 }: { x?: number; y?: number; width?: number }) {
  return <g className="art-rule" strokeWidth="3" strokeLinecap="round">
    <path d={`M${x} ${y}h${width}M${x} ${y + 11}h${width * .86}M${x} ${y + 22}h${width * .63}`} />
  </g>;
}

function Pill({ x, y, width, label, accent = false }: { x: number; y: number; width: number; label: string; accent?: boolean }) {
  return <g><rect x={x} y={y} width={width} height="28" rx="14" className={accent ? 'art-tint art-accent-stroke' : 'art-paper art-outline'} />
    <circle cx={x + 14} cy={y + 14} r="3" className={accent ? 'art-accent-fill' : 'art-dot'} />
    <text x={x + 25} y={y + 18} fontSize="10.5" className={accent ? 'art-accent-text' : 'art-text'}>{label}</text></g>;
}

/** Real vector product scenes: geometry and text stay crisp at every size. */
export default function VectorFeatureArt({ name }: Props) {
  let drawing: ReactNode;
  switch (name) {
    case 'LedgerIllustration':
      drawing = <>
        <g fill="none" className="art-rule" strokeWidth="1.3"><path d="M104 88h28c24 0 14-42 42-42h14M104 88h84M104 88h28c24 0 14 42 42 42h14" /></g>
        <Pill x={22} y={74} width={82} label="main" />
        <g className="art-drift"><Pill x={188} y={32} width={120} label="Staff Infra" accent /></g>
        <Pill x={188} y={74} width={120} label="Founding" /><Pill x={188} y={116} width={120} label="Fullstack" />
        <circle cx="145" cy="88" r="3.5" className="art-accent-fill art-pulse" />
      </>;
      break;
    case 'SpacesIllustration':
      drawing = <>
        <path d="M165 49v73M82 88h166" className="art-rule" fill="none" strokeDasharray="3 5" />
        <g className="art-drift"><Pill x={48} y={36} width={140} label="Infrastructure" accent /></g>
        <Pill x={126} y={76} width={146} label="Founding Engineer" />
        <Pill x={33} y={117} width={131} label="# distributed" /><Pill x={176} y={117} width={119} label="# kubernetes" />
      </>;
      break;
    case 'MatcherIllustration':
      drawing = <><Sheet x={61} width={208}>
        <text x="78" y="49" className="art-text" fontSize="11" fontWeight="500">ATS Rubric</text>
        <text x="252" y="49" textAnchor="end" className="art-accent-text" fontSize="11" fontWeight="600">94% match</text>
        {[0, 1, 2].map((n) => <g key={n}>
          <rect x="78" y={68 + n * 23} width="174" height="6" rx="3" className="art-track" />
          <rect x="78" y={68 + n * 23} width={[164, 143, 152][n]} height="6" rx="3" className="art-accent-fill art-progress" style={{ animationDelay: `${n * -.7}s` }} />
        </g>)}
      </Sheet></>;
      break;
    case 'XyzIllustration':
      drawing = <>
        <Pill x={39} y={28} width={153} label="Accomplished X" />
        <path d="m166 60 0 15m-4-4 4 4 4-4m-4 34v13m-4-4 4 4 4-4" className="art-rule" fill="none" />
        <g className="art-drift"><Pill x={116} y={77} width={166} label="−42% p99 latency" accent /></g>
        <Pill x={41} y={124} width={175} label="By rewriting Redis ingest" />
      </>;
      break;
    case 'CopilotIllustration':
      drawing = <><Sheet x={48} y={30} width={234} height={115}>
        <path d="m68 46 2 6 6 2-6 2-2 6-2-6-6-2 6-2z" className="art-accent-fill art-pulse" />
        <text x="84" y="58" className="art-text" fontSize="11" fontWeight="500">Bullet Copilot</text>
        <text x="66" y="87" className="art-text" fontSize="11">Scaled gRPC streaming to</text>
        <text x="66" y="105" className="art-text" fontSize="13" fontWeight="600">120k requests / second</text>
        <path d="M244 92v15" className="art-accent-stroke art-caret" strokeWidth="1.5" />
        <text x="66" y="128" className="art-accent-text" fontSize="9.5">+42% throughput · Zero fluff</text>
      </Sheet></>;
      break;
    case 'VectorPdfIllustration':
      drawing = <g className="art-drift"><Sheet x={86} y={14} width={158} height={146}>
        <text x="102" y="39" className="art-text" fontSize="12" fontWeight="600">Alex Chen</text>
        <text x="102" y="54" className="art-muted" fontSize="8.5">Staff Infrastructure Engineer</text>
        <path d="M102 66h126" className="art-rule" />
        <Rules x={102} y={80} width={125} /><Rules x={102} y={120} width={112} />
        <path d="M86 31V14h17m124 0h17v17M86 143v17h17m124 0h17v-17" fill="none" className="art-accent-stroke" strokeWidth="1.5" />
      </Sheet></g>;
      break;
    case 'CompanionIllustration':
      drawing = <>
        <g transform="rotate(-7 145 85)"><Sheet x={62} y={23} width={177} height={113}><text x="78" y="47" className="art-muted" fontSize="10">Resume · calibrated</text><Rules x={78} y={67} width={142} /></Sheet></g>
        <g className="art-drift"><Sheet x={91} y={54} width={181} height={104}>
          <text x="107" y="78" className="art-accent-text" fontSize="10.5" fontWeight="500">Cover letter</text>
          <text x="107" y="102" className="art-text" fontSize="11">Matching tone & cadence</text><Rules x={107} y={120} width={144} />
        </Sheet></g>
      </>;
      break;
    case 'TrackerIllustration':
      drawing = <>
        <path d="M51 53h228" className="art-rule" strokeDasharray="3 5" />
        {['Saved', 'Applied', 'Interview'].map((label, n) => <g key={label}>
          <rect x={25 + n * 97} y="65" width="86" height="75" rx="12" className="art-paper art-outline" />
          <circle cx={68 + n * 97} cy="53" r="4" className={n === 2 ? 'art-accent-fill art-pulse' : 'art-dot'} />
          <text x={68 + n * 97} y="94" textAnchor="middle" className="art-text" fontSize="10">{label}</text>
          <rect x={40 + n * 97} y="108" width="56" height="5" rx="2.5" className="art-track" />
          <rect x={40 + n * 97} y="120" width="38" height="5" rx="2.5" className="art-track" />
        </g>)}
        <rect x="234" y="108" width="56" height="5" rx="2.5" className="art-accent-fill art-progress" />
      </>;
      break;
    default:
      drawing = <><Sheet x={54} y={35} width={222} height={106}>
        <text x="72" y="61" className="art-muted" fontSize="10">Locked version</text>
        <text x="72" y="87" className="art-text" fontSize="11.5" fontWeight="500">resume-stripe-v3.2.pdf</text>
        <path d="M72 102h186" className="art-rule" />
        <text x="72" y="123" className="art-muted" fontSize="9.5">SHA-256</text>
        <text x="258" y="123" textAnchor="end" className="art-accent-text" fontSize="9.5">e82a…9f12</text>
        <g className="art-pulse"><circle cx="254" cy="57" r="8" className="art-tint" /><path d="m250 57 3 3 5-6" className="art-accent-stroke" fill="none" strokeWidth="1.4" /></g>
      </Sheet></>;
  }
  return <svg viewBox="0 0 330 175" width="330" height="175" className="feature-art" aria-hidden="true" focusable="false" fill="none" strokeLinecap="round" strokeLinejoin="round">{drawing}</svg>;
}
