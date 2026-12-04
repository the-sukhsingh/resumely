import VectorFeatureArt from './VectorFeatureArt';
import { HairlineLedger, HairlineCalibrate, HairlineCompile } from './WorkflowIllustrations';

type Props = { name: string; workflow?: boolean };

/** Decorative product examples; all feature information remains in the adjacent HTML. */
export default function FeaturePreview({ name, workflow = false }: Props) {
  const WorkflowArt = name === 'HairlineLedger' ? HairlineLedger : name === 'HairlineCalibrate' ? HairlineCalibrate : HairlineCompile;
  return <div aria-hidden="true" data-motion-scene data-workflow={workflow || undefined} className="feature-scene w-full flex items-center justify-center">
    {workflow ? <WorkflowArt /> : <VectorFeatureArt name={name} />}
  </div>;
}
