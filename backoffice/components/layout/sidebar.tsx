'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard, Package, Boxes, ShoppingCart,
  Users, Tag, FileText, Settings, Palette, LogOut, ChevronRight, Menu, X,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Marca } from '@/components/marca/marca'
import { SelectorIdioma, useIdioma } from '@tienda/shared/idiomas-react'
import { marca } from '@tienda/shared/idiomas'
import { guardarIdioma } from '@/app/actions/idioma'

const navItems = [
  { href: '/',             label: marca('Panel'),        icon: LayoutDashboard },
  { href: '/products',     label: marca('Productos'),    icon: Package },
  { href: '/inventory',    label: marca('Inventario'),   icon: Boxes },
  { href: '/orders',       label: marca('Pedidos'),      icon: ShoppingCart },
  { href: '/customers',    label: marca('Clientes'),     icon: Users },
  { href: '/coupons',      label: marca('Cupones'),      icon: Tag },
  { href: '/content',      label: marca('Contenido'),    icon: FileText },
  { href: '/apariencia',   label: marca('Apariencia'),   icon: Palette,  soloAdmin: true },
  { href: '/settings',     label: marca('Configuración'),icon: Settings, soloAdmin: true },
]

interface SidebarProps {
  userName: string
  userRole: 'admin' | 'staff'
}

export function Sidebar({ userName, userRole }: SidebarProps) {
  const { t } = useIdioma()
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  // En celular el menú vive oculto a la izquierda y se abre con el botón ☰.
  // En pantallas medianas (md, 768 px) o más grandes siempre está visible.
  const [abierto, setAbierto] = React.useState(false)

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <>
      {/* Barra superior solo en celular: nombre y botón para abrir el menú */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200 flex-shrink-0">
        <Marca tamano="sm" />
        <button type="button" onClick={() => setAbierto(true)} aria-label={t('Abrir menú')}
          className="p-2 rounded-md text-gray-600 hover:text-brand-ink hover:bg-gray-100">
          <Menu size={20} />
        </button>
      </div>

      {/* Fondo oscuro detrás del menú abierto en celular */}
      {abierto && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/40" onClick={() => setAbierto(false)} aria-hidden />
      )}

    <aside className={cn(
      'w-60 bg-white border-r border-gray-200 flex flex-col h-full flex-shrink-0',
      'fixed inset-y-0 left-0 z-50 transition-transform md:static md:translate-x-0',
      abierto ? 'translate-x-0' : '-translate-x-full',
    )}>
      {/* Logo */}
      <div className="px-5 py-5 border-b border-gray-100 flex items-start justify-between">
        <div>
        <Marca />
        <p className="text-xs text-gray-500 mt-1.5">{t('Panel de gestión')}</p>
        </div>
        <button type="button" onClick={() => setAbierto(false)} aria-label={t('Cerrar menú')}
          className="md:hidden p-1.5 rounded-md text-gray-500 hover:text-brand-ink hover:bg-gray-100">
          <X size={18} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.filter(item => !item.soloAdmin || userRole === 'admin').map(({ href, label, icon: Icon }) => {
          const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              // En celular, al elegir una sección se cierra el menú
              onClick={() => setAbierto(false)}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors group',
                isActive
                  ? 'bg-brand-accent/10 text-brand-accent'
                  : 'text-gray-600 hover:text-brand-ink hover:bg-gray-100'
              )}
            >
              <Icon size={18} />
              {t(label)}
              {isActive && <ChevronRight size={14} className="ml-auto opacity-60" />}
            </Link>
          )
        })}
      </nav>

      {/* User footer */}
      <div className="px-3 py-4 border-t border-gray-100">
        <div className="px-3 py-2 mb-1">
          <p className="text-sm font-medium text-brand-ink truncate">{userName}</p>
          <p className="text-xs text-gray-500 capitalize">{userRole === 'admin' ? t('Administrador') : t('Personal', undefined, 'rol')}</p>
        </div>
        <div className="px-3 mb-1">
          <SelectorIdioma guardar={guardarIdioma} className="w-full text-xs text-gray-600 bg-white border border-gray-200 rounded-md px-2 py-1.5" />
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-md text-sm text-gray-600 hover:text-brand-ink hover:bg-gray-100 transition-colors"
        >
          <LogOut size={18} />
          {t('Cerrar sesión')}
        </button>
      </div>
    </aside>
    </>
  )
}
