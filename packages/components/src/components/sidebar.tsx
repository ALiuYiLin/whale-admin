import * as React from 'react'

import { cn } from '../lib/utils'

export interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  /** 折叠态：只保留图标，宽度收窄到 72px */
  collapsed?: boolean
}

export const Sidebar = React.forwardRef<HTMLElement, SidebarProps>(
  ({ className, collapsed = false, children, ...props }, ref) => (
    <aside
      ref={ref}
      data-collapsed={collapsed ? 'true' : undefined}
      className={cn('whale-sidebar', className)}
      {...props}
    >
      {children}
    </aside>
  ),
)
Sidebar.displayName = 'Sidebar'

export interface SidebarBrandProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode
  title: string
  subtitle?: string
}

export const SidebarBrand = React.forwardRef<HTMLDivElement, SidebarBrandProps>(
  ({ className, icon, title, subtitle, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('whale-sidebar__brand', className)}
      {...props}
    >
      <span className="whale-sidebar__brand-mark">{icon}</span>
      <span className="whale-sidebar__brand-text">
        <span className="whale-sidebar__brand-name">{title}</span>
        {subtitle ? <span className="whale-sidebar__brand-sub">{subtitle}</span> : null}
      </span>
    </div>
  ),
)
SidebarBrand.displayName = 'SidebarBrand'

export function SidebarNav({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
  return (
    <nav
      className={cn('whale-sidebar__nav', className)}
      {...props}
    />
  )
}
SidebarNav.displayName = 'SidebarNav'

export interface SidebarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string
}

export function SidebarGroup({ className, label, children, ...props }: SidebarGroupProps) {
  return (
    <div
      className={cn('whale-sidebar__group', className)}
      {...props}
    >
      {label ? <div className="whale-sidebar__group-label">{label}</div> : null}
      {children}
    </div>
  )
}
SidebarGroup.displayName = 'SidebarGroup'

export interface SidebarItemProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  icon?: React.ReactNode
  active?: boolean
  badge?: React.ReactNode
  href?: string
}

export const SidebarItem = React.forwardRef<HTMLButtonElement | HTMLAnchorElement, SidebarItemProps>(
  ({ className, icon, active = false, badge, href, children, ...props }, ref) => {
    const content = (
      <>
        <span className="whale-sidebar__item-indicator" aria-hidden="true" />
        {icon ? <span className="whale-sidebar__item-icon">{icon}</span> : null}
        <span className="whale-sidebar__item-label">{children}</span>
        {badge != null ? <span className="whale-sidebar__item-badge">{badge}</span> : null}
      </>
    )

    const itemProps = {
      className: cn('whale-sidebar__item', className),
      'data-active': active ? 'true' : undefined,
      'aria-current': active ? ('page' as const) : undefined,
    }

    if (href) {
      return (
        <a
          ref={ref as React.Ref<HTMLAnchorElement>}
          href={href}
          {...itemProps}
          {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        >
          {content}
        </a>
      )
    }

    return (
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        type="button"
        {...itemProps}
        {...props}
      >
        {content}
      </button>
    )
  },
)
SidebarItem.displayName = 'SidebarItem'

export function SidebarSpacer() {
  return <div className="whale-sidebar__spacer" aria-hidden="true" />
}

export interface SidebarStatusProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  description?: string
  /** 状态点颜色，默认品牌色 */
  dotColor?: string
}

export function SidebarStatus({ className, title, description, dotColor, ...props }: SidebarStatusProps) {
  return (
    <div
      className={cn('whale-sidebar__status-wrap', className)}
      {...props}
    >
      <div className="whale-sidebar__status">
        <span className="whale-sidebar__status-line">
          <span
            className="whale-sidebar__status-dot"
            style={dotColor ? { background: dotColor } : undefined}
          />
          {title}
        </span>
        {description ? <span className="whale-sidebar__status-desc">{description}</span> : null}
      </div>
    </div>
  )
}
SidebarStatus.displayName = 'SidebarStatus'

export interface SidebarUserProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  name: string
  role?: string
  avatarText?: string
}

export const SidebarUser = React.forwardRef<HTMLButtonElement, SidebarUserProps>(
  ({ className, name, role, avatarText, ...props }, ref) => (
    <div className="whale-sidebar__footer">
      <button
        ref={ref}
        type="button"
        className={cn('whale-sidebar__user', className)}
        {...props}
      >
        <span className="whale-sidebar__avatar">{avatarText ?? name.slice(0, 1)}</span>
        <span className="whale-sidebar__user-meta">
          <span className="whale-sidebar__user-name">{name}</span>
          {role ? <span className="whale-sidebar__user-role">{role}</span> : null}
        </span>
        <svg
          className="whale-sidebar__user-chevron"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m7 15 5 5 5-5" />
          <path d="m7 9 5-5 5 5" />
        </svg>
      </button>
    </div>
  ),
)
SidebarUser.displayName = 'SidebarUser'
