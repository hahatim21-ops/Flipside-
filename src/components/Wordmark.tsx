/** The Flipside wordmark: the dot of the i is a tiny two-tone ball. */
export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`wordmark ${className}`} role="img" aria-label="Flipside">
      <span aria-hidden="true">fl</span>
      <span className="wordmark__i" aria-hidden="true">
        ı
        <svg className="wordmark__dot" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M1 10a9 9 0 0 1 18 0z" fill="#6B4226" />
          <path d="M1 10h18a9 9 0 0 1-18 0z" fill="#8A9A74" />
          <rect x="0.5" y="8.6" width="19" height="2.8" rx="1" fill="#4F5D3F" />
        </svg>
      </span>
      <span aria-hidden="true">pside</span>
    </span>
  );
}
