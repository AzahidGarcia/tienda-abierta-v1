import { requireStaff } from '@/lib/auth'
import { Sidebar } from '@/components/layout/sidebar'
import { Asistente } from '@/components/asistente/asistente'
import { configAsistente } from '@/lib/asistente'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'
import { esProveedorLocal } from '@tienda/shared/asistente'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Segunda capa de seguridad (la primera es proxy.ts): cada página y
  // acción del panel también llama a requireStaff() por su cuenta.
  const { staff } = await requireStaff()

  // Asistente de IA: se lee la configuración en el servidor y al navegador
  // solo le llega si está activo y qué aviso mostrar (nunca la llave).
  // Si falta configurarlo, solo administración ve el botón, con los pasos.
  const asistente = configAsistente(await leerTraductor())
  const esAdmin = staff.role === 'admin'
  const mostrarAsistente = asistente.activo || esAdmin

  return (
    // Celular: barra arriba y contenido abajo. md (768 px) o más: menú a la izquierda.
    <div className="flex flex-col md:flex-row h-screen overflow-hidden bg-gray-50">
      <Sidebar userName={staff.full_name} userRole={staff.role} />
      {/* pb-20: espacio para que el botón del asistente no tape lo último de la página */}
      <main className={mostrarAsistente ? 'flex-1 overflow-y-auto pb-20' : 'flex-1 overflow-y-auto'}>
        {children}
      </main>
      {mostrarAsistente && (
        <Asistente
          activo={asistente.activo}
          local={esProveedorLocal(asistente)}
          problema={esAdmin ? asistente.problema : ''}
        />
      )}
    </div>
  )
}
