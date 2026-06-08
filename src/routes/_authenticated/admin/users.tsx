import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { toast } from 'sonner'
import { useUsuarios, usePersonal, useUpdateUsuario, useCreateUsuario } from '@/application/hooks/use-queries'
import { requireUseCase } from '@/lib/role-access'
import { useAuthStore } from '@/store/auth-store'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { ShieldCheck, Eye, CheckCircle, XCircle, UserCog, Plus, X } from 'lucide-react'
import { Usuario } from '@/domain/models/usuario'

export const Route = createFileRoute('/_authenticated/admin/users')({
  beforeLoad: () => requireUseCase('users'),
  component: UsersPage,
})

function canToggleEstado(usuario: Usuario, currentUserId?: number): boolean {
  if (usuario.rol === 'admin') return false
  if (currentUserId !== undefined && usuario.idUsuario === currentUserId) return false
  return true
}

function UsersPage() {
  const { user: currentUser } = useAuthStore()
  const { data: usuarios, isLoading } = useUsuarios()
  const { data: personal } = usePersonal()
  const updateUsuario = useUpdateUsuario()
  const createUsuario = useCreateUsuario()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    email: '',
    password: '',
    nombreUsuario: '',
    idPersonal: '',
  })

  const nombrePersonal = (idPersonal?: number) =>
    personal?.find((p) => p.idPersonal === idPersonal)?.nombresApellidos ?? '—'

  const handleCreate = () => {
    if (!form.email || !form.password || !form.nombreUsuario) {
      toast.error('Completa email, contraseña y nombre de usuario')
      return
    }
    createUsuario.mutate(
      {
        email: form.email,
        password: form.password,
        nombreUsuario: form.nombreUsuario,
        rol: 'supervisor',
        idPersonal: form.idPersonal ? Number(form.idPersonal) : undefined,
      },
      {
        onSuccess: () => {
          toast.success('Supervisor creado correctamente')
          setShowForm(false)
          setForm({ email: '', password: '', nombreUsuario: '', idPersonal: '' })
        },
        onError: (err) => toast.error(err.message),
      }
    )
  }

  const toggleEstado = (usuario: Usuario) => {
    if (!canToggleEstado(usuario, currentUser?.idUsuario)) {
      toast.error('No puedes desactivar al administrador del sistema')
      return
    }
    const nuevo = usuario.estado === 'activo' ? 'inactivo' : 'activo'
    updateUsuario.mutate(
      { idUsuario: usuario.idUsuario, data: { estado: nuevo } },
      { onSuccess: () => toast.success(`Usuario ${nuevo}`) }
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={UserCog}
        title="Gestión de Usuarios"
        description="Gestiona supervisores de acceso. Solo existe un administrador del sistema."
        action={
          <Button variant="accent" onClick={() => setShowForm(!showForm)}>
            <Plus size={16} /> Nuevo supervisor
          </Button>
        }
      />

      {showForm && (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-primary">Crear supervisor</h3>
            <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600" aria-label="Cerrar">
              <X size={16} />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Correo</Label>
              <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="usuario@comedor.local" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="nombreUsuario">Nombre de usuario</Label>
              <Input id="nombreUsuario" value={form.nombreUsuario} onChange={(e) => setForm({ ...form, nombreUsuario: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Contraseña</Label>
              <Input id="password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="idPersonal">Personal vinculado (opcional)</Label>
              <select id="idPersonal" value={form.idPersonal} onChange={(e) => setForm({ ...form, idPersonal: e.target.value })} className="flex h-11 w-full rounded-xl border border-border bg-muted px-3 text-sm">
                <option value="">Sin vincular</option>
                {personal?.map((p) => (
                  <option key={p.idPersonal} value={p.idPersonal}>{p.nombresApellidos}</option>
                ))}
              </select>
            </div>
          </div>
          <Button onClick={handleCreate} disabled={createUsuario.isPending}>
            {createUsuario.isPending ? 'Creando...' : 'Crear supervisor'}
          </Button>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="px-6 py-3 font-semibold text-muted-foreground">Usuario</th>
                <th className="px-6 py-3 font-semibold text-muted-foreground">Email</th>
                <th className="px-6 py-3 font-semibold text-muted-foreground">Nombre</th>
                <th className="px-6 py-3 font-semibold text-muted-foreground">Rol</th>
                <th className="px-6 py-3 font-semibold text-muted-foreground text-center">Estado</th>
                <th className="px-6 py-3 font-semibold text-muted-foreground text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="px-6 py-3"><Skeleton className="h-8 w-full" /></td>
                  </tr>
                ))
              ) : (
                usuarios?.map((usuario) => (
                  <tr key={usuario.idUsuario} className="hover:bg-slate-50">
                    <td className="px-6 py-3 font-mono text-primary">{usuario.nombreUsuario}</td>
                    <td className="px-6 py-3 text-slate-500">{usuario.email ?? '—'}</td>
                    <td className="px-6 py-3 font-medium">{nombrePersonal(usuario.idPersonal)}</td>
                    <td className="px-6 py-3">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${usuario.rol === 'admin' ? 'bg-primary/10 text-primary' : 'bg-accent/10 text-accent'}`}>
                        {usuario.rol === 'admin' ? <ShieldCheck size={12} /> : <Eye size={12} />}
                        {usuario.rol === 'admin' ? 'Administrador' : 'Supervisor'}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-center">
                      {usuario.estado === 'activo' ? (
                        <span className="inline-flex items-center gap-1 text-green-600 text-xs font-semibold"><CheckCircle size={14} /> Activo</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-slate-400 text-xs font-semibold"><XCircle size={14} /> Inactivo</span>
                      )}
                    </td>
                    <td className="px-6 py-3 text-center">
                      {canToggleEstado(usuario, currentUser?.idUsuario) ? (
                        <Button variant="outline" size="sm" onClick={() => toggleEstado(usuario)}>
                          {usuario.estado === 'activo' ? 'Desactivar' : 'Activar'}
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">Protegido</span>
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
