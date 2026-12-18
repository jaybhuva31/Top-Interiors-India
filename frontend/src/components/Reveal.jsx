import { useReveal } from '../hooks/useReveal';

export default function Reveal({
  children,
  className = '',
  delay = 0,
  variant = 'up',
  as: Component = 'div',
  style = {},
}) {
  const [ref, visible] = useReveal();

  return (
    <Component
      ref={ref}
      className={`reveal reveal-${variant} ${visible ? 'is-visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms`, ...style }}
    >
      {children}
    </Component>
  );
}
