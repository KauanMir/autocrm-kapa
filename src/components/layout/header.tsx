import { MobileNav } from './mobile-nav'
import { SearchBar } from './search-bar'
import { UserMenu } from './user-menu'
import { NotificationDropdown } from '@/components/notifications/notification-dropdown'

export function Header() {
  return (
    <header className="flex h-14 items-center justify-between border-b border-[var(--lux-line)] bg-[var(--lux-surface)] px-4 lg:px-6">
      {/* Left: mobile hamburger */}
      <div className="flex items-center gap-2">
        <MobileNav />
      </div>

      {/* Center: search */}
      <div className="flex flex-1 items-center justify-end gap-2 lg:justify-center lg:px-8">
        <SearchBar />
      </div>

      {/* Right: notifications + user menu */}
      <div className="flex items-center gap-2">
        <NotificationDropdown />
        <UserMenu />
      </div>
    </header>
  )
}
