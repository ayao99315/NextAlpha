import { ROUTES, BLOCK_ROUTES } from '@/lib/constants'
import { Users, LayoutDashboard, ShoppingCart, Coins, Bot, User, KeyRound, Image, Presentation, MousePointerClick, Tags, type LucideIcon, LogIn, UserPlus, ShieldOff, CircleSlash, FileQuestion } from 'lucide-react'

/**
 * Sidebar navigation configuration for Admin, Settings, and Blocks sections.
 * Shape matches the expectations of Sidebar Navigation component.
 * Icons come from lucide-react and are safe to be referenced here.
 */

// Local structural types to avoid importing component types
type IconType = LucideIcon
type LinkItem = { type: 'link'; titleKey: string; url: string; icon?: IconType }
type ChildItem = { titleKey: string; url: string; icon?: IconType }
type CollapsibleItem = { type: 'collapsible'; titleKey: string; icon?: IconType; children: ChildItem[] }
export type SidebarNavSection = { groupKey?: string; items: (LinkItem | CollapsibleItem)[] }

// Admin: dashboard + management + settings links
export const SIDEBAR_NAV_ADMIN: SidebarNavSection[] = [
  {
    groupKey: 'nav.group.general',
    items: [
      { type: 'link', titleKey: 'nav.admin.dashboard', url: ROUTES.ADMIN_ROOT, icon: LayoutDashboard },
      { type: 'link', titleKey: 'nav.admin.users', url: ROUTES.ADMIN_USERS, icon: Users },
      { type: 'link', titleKey: 'nav.admin.orders', url: ROUTES.ADMIN_ORDERS, icon: ShoppingCart },
    ],
  },
  {
    groupKey: 'nav.group.other',
    items: [
      { type: 'link', titleKey: 'nav.other.credits', url: ROUTES.ADMIN_CREDITS, icon: Coins },
      { type: 'link', titleKey: 'nav.other.models', url: ROUTES.ADMIN_MODELS, icon: Bot },
    ],
  },
  {
    groupKey: 'nav.group.settings',
    items: [
      { type: 'link', titleKey: 'nav.settings.profile', url: ROUTES.SETTING_PROFILE, icon: User },
      { type: 'link', titleKey: 'nav.settings.password', url: ROUTES.SETTING_PASSWORD, icon: KeyRound },
    ],
  },
]

// Settings: keep same structure for consistency (can be simplified later if needed)
export const SIDEBAR_NAV_SETTINGS: SidebarNavSection[] = SIDEBAR_NAV_ADMIN

// Blocks: built-in components showcase
export const SIDEBAR_NAV_BLOCKS: SidebarNavSection[] = [
  {
    groupKey: 'nav.group.general',
    items: [
      { type: 'link', titleKey: 'nav.blocks.dashboard', url: BLOCK_ROUTES.DASHBOARD, icon: LayoutDashboard },
      { type: 'link', titleKey: 'nav.blocks.hero', url: BLOCK_ROUTES.HERO, icon: Presentation },
      { type: 'link', titleKey: 'nav.blocks.cta', url: BLOCK_ROUTES.CTA, icon: MousePointerClick },
      { type: 'link', titleKey: 'nav.blocks.pricing', url: BLOCK_ROUTES.PRICING, icon: Tags },
    ],
  },
  {
    groupKey: 'nav.group.ai',
    items: [
      { type: 'link', titleKey: 'nav.blocks.aiChat', url: BLOCK_ROUTES.AI_CHAT, icon: Bot },
      { type: 'link', titleKey: 'nav.blocks.aiImage', url: BLOCK_ROUTES.AI_IMAGE, icon: Image },
    ],
  },
  {
    groupKey: 'nav.group.auth',
    items: [
      {type: 'link', titleKey: 'nav.auth.signIn', url: BLOCK_ROUTES.SIGNIN, icon: LogIn },
      {type: 'link', titleKey: 'nav.auth.signUp', url: BLOCK_ROUTES.SIGNUP, icon: UserPlus },
    ],
  },
  {
    groupKey: 'nav.group.errors',
    items: [
      {type: 'link', titleKey: 'nav.errors.forbidden', url: BLOCK_ROUTES.FORBIDDEN, icon: ShieldOff },
      {type: 'link', titleKey: 'nav.errors.unauthorized', url: BLOCK_ROUTES.UNAUTHORIZED, icon: CircleSlash },
      {type: 'link', titleKey: 'nav.errors.notFound', url: BLOCK_ROUTES.NOT_FOUND, icon: FileQuestion },
    ],
  },
]
