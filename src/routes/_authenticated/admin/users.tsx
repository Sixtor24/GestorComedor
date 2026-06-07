import { createFileRoute } from '@tanstack/react-router'
import { useUsuarios, usePersonal } from '@/application/hooks/use-queries'
import { requireUseCase } from '@/lib/role-access'
import { ShieldCheck, Eye, CheckCircle, XCircle } from 'lucide-react'

export const Route = createFileRoute('/_authenticated/admin/users')({
  beforeLoad: () => requireUseCase('users'),
  component: UsersPage,
})

function UsersPage() {
  const { data: usuarios, isLoading } = useUsuarios()
  const { data: personal } = usePersonal()

  const nombrePersonal = (idPersonal?: number) =>
    personal?.find((p) => p.idPersonal === idPersonal)?.nombresApellidos ?? '—'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-primary">Gestión de Usuarios</h1>
        <p className="text-slate-500 text-sm mt-1">Cuentas de acceso al sistema y asignación de roles.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="px-6 py-3 font-semibold text-muted-foreground">Usuario</th>
              <th className="px-6 py-3 font-semibold text-muted-foreground">Nombre</th>
              <th className="px-6 py-3 font-semibold text-muted-foreground">Rol</th>
              <th className="px-6 py-3 font-semibold text-muted-foreground">Personal vinculado</th>
              <th className="px-6 py-3 font-semibold text-muted-foreground text-center">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="px-6 py-4 text-center text-muted-foreground">
                  Cargando usuarios...
                </td>
              </tr>
            ) : (
              usuarios?.map((usuario) => (
                <tr key={usuario.idUsuario} className="hover:bg-slate-50">
                  <td className="px-6 py-3 font-mono text-primary">{usuario.nombreUsuario}</td>
                  <td className="px-6 py-3 font-medium">{nombrePersonal(usuario.idPersonal)}</td>
                  <td className="px-6 py-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                        usuario.rol === 'admin'
                          ? 'bg-primary/10 text-primary'
                          : 'bg-accent/10 text-accent'
                      }`}
                    >
                      {usuario.rol === 'admin' ? <ShieldCheck size={12} /> : <Eye size={12} />}
                      {usuario.rol === 'admin' ? 'Administrador' : 'Supervisor'}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-slate-500">
                    {usuario.idPersonal ? `#${usuario.idPersonal}` : '—'}
                  </td>
                  <td className="px-6 py-3 text-center">
                    {usuario.estado === 'activo' ? (
                      <span className="inline-flex items-center gap-1 text-green-600 text-xs font-semibold">
                        <CheckCircle size={14} /> Activo
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-slate-400 text-xs font-semibold">
                        <XCircle size={14} /> Inactivo
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  )
}
