type Props = { name: string; workflow?: boolean };

/** Decorative product examples; all feature information remains in the adjacent HTML. */
export default function FeaturePreview({ name, workflow = false }: Props) {
  const width = workflow ? 320 : 330;
  const height = workflow ? 240 : 175;
  return <div aria-hidden="true" className="w-full flex items-center justify-center">
    <img src={`/previews/${name}-light.png`} alt="" width={width} height={height} loading="lazy" decoding="async" className="block h-auto max-w-full dark:hidden" />
    <img src={`/previews/${name}-dark.png`} alt="" width={width} height={height} loading="lazy" decoding="async" className="hidden h-auto max-w-full dark:block" />
  </div>;
}
