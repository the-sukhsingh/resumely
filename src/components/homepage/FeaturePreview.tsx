import {
  LedgerIllustration, SpacesIllustration, MatcherIllustration, XyzIllustration,
  CopilotIllustration, VectorPdfIllustration, CompanionIllustration,
  TrackerIllustration, SnapshotIllustration,
} from './FeatureIllustrations';
import { HairlineLedger, HairlineCalibrate, HairlineCompile } from './WorkflowIllustrations';

type Props = { name: string; workflow?: boolean };

const featureIllustrations = {
  LedgerIllustration, SpacesIllustration, MatcherIllustration, XyzIllustration,
  CopilotIllustration, VectorPdfIllustration, CompanionIllustration,
  TrackerIllustration, SnapshotIllustration,
};

/** Decorative product examples; all feature information remains in the adjacent HTML. */
export default function FeaturePreview({ name, workflow = false }: Props) {
  const WorkflowArt = name === 'HairlineLedger' ? HairlineLedger : name === 'HairlineCalibrate' ? HairlineCalibrate : HairlineCompile;
  const FeatureArt = featureIllustrations[name as keyof typeof featureIllustrations] ?? SnapshotIllustration;
  return <div aria-hidden="true" data-motion-scene data-workflow={workflow || undefined} className="feature-scene w-full flex items-center justify-center">
    {workflow ? <WorkflowArt /> : <div className="feature-art original-feature-art">
      <div className="art-drift w-full"><FeatureArt /></div>
    </div>}
  </div>;
}
