export function Price({ main, detail }: { main: string; detail?: string }) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-2">
      <span className="font-display text-copper-400 text-xl whitespace-nowrap">
        {main}
      </span>
      {detail ? <span className="text-cream-300 text-sm">{detail}</span> : null}
    </p>
  );
}
