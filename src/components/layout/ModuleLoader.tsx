interface ModuleLoaderProps {
  title: string;
  subtitle: string;
  dark?: boolean;
}

export function ModuleLoader({ title, subtitle, dark = false }: ModuleLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex min-h-[100dvh] w-full flex-col items-center justify-center px-6 text-center ${
        dark ? 'bg-obsidian text-roseCode-ivory' : 'bg-crimson text-paper'
      }`}
    >
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-current border-t-transparent opacity-85" />
      <h2 className="mt-5 font-serif text-2xl font-bold">{title}</h2>
      <p className="mt-1.5 max-w-xs text-sm opacity-80">{subtitle}</p>
    </div>
  );
}
