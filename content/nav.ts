export interface NavChild {
  label: string
  href: string
  desc: string
  category?: string
}

export interface NavItem {
  label: string
  href?: string
  children?: NavChild[]
}

export const navItems: NavItem[] = [
  { label: 'Pylos', href: '/products/pylos' },
  { label: 'Services', href: '/services' },
  { label: 'Resources', href: '/resources' },
]
