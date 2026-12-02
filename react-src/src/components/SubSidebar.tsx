import { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { Icon, cn } from './ui';

export interface SubSidebarItem {
  id: string;
  label: string;
  /** Lucide icon paths (children of <Icon>). */
  icon: ReactNode;
}

/**
 * Section menu of a screen, same look as Cookie Consent Manager's SubSidebar: a full-height 16rem column with a
 * right border from the `lg` breakpoint up, a scrollable row of tabs below it. Every item is a link to `${basePath}/${id}`.
 */
export function SubSidebar({ items, basePath, label }: { items: SubSidebarItem[]; basePath: string; label: string }) {
  return (
    <nav
      aria-label={label}
      className="lal-flex lal-w-full lal-shrink-0 lal-gap-1 lal-overflow-x-auto lal-border-b lal-bg-card lal-px-2 lal-py-1.5 lg:lal-w-64 lg:lal-flex-col lg:lal-gap-0.5 lg:lal-overflow-visible lg:lal-border-b-0 lg:lal-border-r lg:lal-bg-sub-sidebar lg:lal-p-3"
    >
      {items.map((item) => (
        <NavLink
          key={item.id}
          to={`${basePath}/${item.id}`}
          className={({ isActive }) => cn(
            'lal-flex lal-shrink-0 lal-items-center lal-gap-1.5 lal-whitespace-nowrap lal-rounded-md lal-px-2.5 lal-py-1.5 lal-text-xs lal-font-medium lg:lal-gap-2.5 lg:lal-px-3 lg:lal-py-2 lg:lal-text-sm lal-no-underline lal-transition-colors',
            isActive ? 'lal-bg-accent lal-text-accent-foreground' : 'lal-text-foreground/70 hover:lal-bg-muted hover:lal-text-foreground',
          )}
        >
          <Icon>{item.icon}</Icon>
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
