import { Link as RouterLink } from '@tanstack/react-router';
import type { ComponentProps } from 'react';

type Props = Omit<ComponentProps<'a'>, 'href'> & { href: string; prefetch?: boolean };
export default function Link({ href, prefetch, ...props }: Props) {
  if (/^(https?:|mailto:|tel:|#|\/r\/|\/resume\/view\/)/.test(href) || props.download || props.target === '_blank') {
    return <a href={href} {...props} />;
  }
  return <RouterLink to={href} preload={prefetch === false ? false : 'intent'} {...props} />;
}
