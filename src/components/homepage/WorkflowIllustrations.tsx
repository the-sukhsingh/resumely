import type { ReactNode } from 'react';
import hairlineData from './hairlineData.json';

function Canvas({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 300 230" width="320" height="240" className="workflow-art" aria-hidden="true" focusable="false" fill="none" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">{children}</svg>;
}
function Rules({ paths }: { paths: string[] }) {
  return <g className="workflow-rule" strokeWidth=".8">{paths.map((path, index) => <path key={index} d={path} />)}</g>;
}

export function HairlineLedger() {
  const { tray, cards } = hairlineData.ledger;
  return <Canvas>
    <path d={tray.sil} className="workflow-paper" /><path d={tray.crease} className="workflow-rule" />
    {cards.map((card, index) => <g key={index} className={index === 3 ? 'art-drift' : undefined}>
      <path d={card.outline} className={card.isHi ? 'workflow-paper workflow-accent' : 'workflow-paper'} />
      <Rules paths={card.rules} />
    </g>)}
  </Canvas>;
}
export function HairlineCalibrate() {
  const { base, dial, ticks, needle, centerP } = hairlineData.calibrate;
  return <Canvas>
    <path d={base.sil} className="workflow-paper" /><path d={base.crease} className="workflow-rule" />
    <path d={dial.sil} className="workflow-paper" /><path d={dial.crease} className="workflow-rule" />
    <Rules paths={ticks} />
    <path d={needle} className="workflow-accent art-needle" strokeWidth="1.6" style={{ transformOrigin: `${centerP[0]}px ${centerP[1]}px` }} />
    <circle cx={centerP[0]} cy={centerP[1]} r="3.2" className="workflow-bead art-pulse" />
  </Canvas>;
}
export function HairlineCompile() {
  const { dock, slot, sheet, fold, lines, beadP } = hairlineData.compile;
  return <Canvas>
    <path d={dock.sil} className="workflow-paper" /><path d={dock.crease} className="workflow-rule" />
    <path d={slot} className="workflow-rule" />
    <g className="art-drift"><path d={sheet} className="workflow-paper" />
      <path d={fold} className="workflow-rule" /><Rules paths={lines} />
    </g>
    <circle cx={beadP[0]} cy={beadP[1]} r="3" className="workflow-bead art-pulse" />
  </Canvas>;
}
