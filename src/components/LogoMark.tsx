/** The Flipside mark: two halves pouring into one glass. Transparent PNG in /public. */
export function LogoMark({ className = '' }: { className?: string }) {
  return <img className={`logo-mark ${className}`} src="/logo.png" alt="" aria-hidden="true" width={782} height={780} decoding="async" />;
}
