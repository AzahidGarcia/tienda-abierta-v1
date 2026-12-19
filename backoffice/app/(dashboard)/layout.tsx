import { requireStaff } from '@/lib/auth'
import { Sidebar } from '@/components/layout/sidebar'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Segunda capa de seguridad (la primera es proxy.ts): cada página y
  // acción del panel también llama a requireStaff() por su cuenta.
  const { staff } = await requireStaff()

  return (
    // Celular: barra arriba y contenido abajo. md (768 px) o más: menú a la izquierda.
    <div className="flex flex-col md:flex-row h-screen overflow-hidden bg-gray-50">
      <Sidebar userName={staff.full_name} userRole={staff.role} />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}
