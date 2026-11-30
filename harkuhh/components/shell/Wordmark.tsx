export default function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <svg width="36" height="24" viewBox="0 0 36 24" fill="none" aria-hidden="true">
        <circle cx="8" cy="15" r="6" stroke="currentColor" strokeWidth="2.5" />
        <circle cx="28" cy="15" r="6" stroke="currentColor" strokeWidth="2.5" />
        <path d="M8 15 L15 6 H24 L28 15 M15 6 L19 15 H8" stroke="var(--signal)" strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
      <span className="font-display text-[26px] !normal-case !tracking-normal">BestBikeForMe</span>
    </span>
  );
}
