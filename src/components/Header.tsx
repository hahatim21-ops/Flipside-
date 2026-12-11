import { forwardRef } from 'react';
import { scrollToTarget } from '../lib/gsap';
import { LogoMark } from './LogoMark';
import { Wordmark } from './Wordmark';
import { IconBag } from './Icons';

const LINKS = [
  ['#twist', 'The twist'],
  ['#flavours', 'Flavours'],
  ['#game', 'Make one'],
  ['#coorg', 'Coorg'],
  ['#rights', 'Rights'],
  ['#shop', 'Shop'],
] as const;

export const Header = forwardRef<HTMLButtonElement, { count: number }>(function Header({ count }, bagRef) {
  const go = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    scrollToTarget(href);
  };
  return (
    <header className="site-header">
      <div className="site-header__pill">
        <a href="#hero" className="site-header__logo" onClick={(e) => go(e, '#hero')}>
          <LogoMark />
          <Wordmark />
        </a>
        <nav aria-label="Primary">
          <ul className="site-header__links">
            {LINKS.map(([href, label]) => (
              <li key={href}>
                <a href={href} onClick={(e) => go(e, href)}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button
          ref={bagRef}
          type="button"
          className="bag-button"
          onClick={() => scrollToTarget('#shop')}
          aria-label={`Bag, ${count} ${count === 1 ? 'item' : 'items'}. Go to shop`}
        >
          <IconBag size={22} />
          <span className="bag-button__count" aria-hidden="true">
            {count}
          </span>
        </button>
      </div>
    </header>
  );
});
