import { Marquee } from '@decky/ui';
import { FC, ComponentProps } from 'react';

// Some Steam client builds do not expose the native scrolling text component.
const StaticLabel: FC<ComponentProps<typeof Marquee>> = ({ children, className, style }) => (
  <span className={className} style={{ ...style, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
    {children}
  </span>
);

export default Marquee ?? StaticLabel;
