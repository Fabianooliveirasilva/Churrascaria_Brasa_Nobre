export function Price({ main, detail }: { main: string; detail?: string }) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-2">
      <span className="font-display text-xl whitespace-nowrap text-copper-400">{main}</span>
      {detail ? <span className="text-sm text-cream-300">{detail}</span> : null}
    </p>
  );
}
