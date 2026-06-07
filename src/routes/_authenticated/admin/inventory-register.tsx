import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useAuthStore } from '@/store/auth-store'
import { requireUseCase } from '@/lib/role-access'
import { useAddMateriaPrima } from '@/application/hooks/use-queries'
import { Package, ArrowRight, ArrowLeft, Check, CircleDot } from 'lucide-react'

export const Route = createFileRoute('/_authenticated/admin/inventory-register')({
  beforeLoad: () => requireUseCase('inventory'),
  component: InventoryRegisterPage,
})

interface FormData {
  nombre: string
  codigo: string
  descripcion: string
  categoria: string
  cantidad: string
  stockMinimo: string
  requiereRefrigeracion: boolean
}

const STEPS = [
  { label: 'Detalles', description: 'Datos de materia prima' },
  { label: 'Stock', description: 'Cantidad inicial' },
  { label: 'Confirmar', description: 'Revisar y guardar' },
]

function InventoryRegisterPage() {
  const { user } = useAuthStore()
  const addMateriaPrima = useAddMateriaPrima()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState<FormData>({
    nombre: '',
    codigo: '',
    descripcion: '',
    categoria: '',
    cantidad: '',
    stockMinimo: '',
    requiereRefrigeracion: false,
  })
  const [submitted, setSubmitted] = useState(false)

  const updateForm = (field: keyof FormData, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const canProceed = () => {
    if (step === 0) return form.nombre.trim() !== '' && form.codigo.trim() !== ''
    if (step === 1) return form.cantidad.trim() !== '' && form.stockMinimo.trim() !== ''
    return true
  }

  const handleSubmit = () => {
    if (!user) return
    addMateriaPrima.mutate({
      data: {
        nombre: form.nombre,
        codigo: Number(form.codigo),
        descripcion: form.descripcion || form.nombre,
        categoria: form.categoria || 'General',
        fechaVencimiento: new Date(Date.now() + 180 * 86400000).toISOString().split('T')[0],
        requiereRefrigeracion: form.requiereRefrigeracion,
      },
      idUsuario: user.idUsuario,
      stockInicial: Number(form.cantidad),
      stockMinimo: Number(form.stockMinimo),
    })
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto mt-20 text-center space-y-6">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
          <Check size={36} className="text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-primary">Registro exitoso</h2>
        <p className="text-slate-500 text-sm">
          <span className="font-bold text-primary">{form.nombre}</span> fue registrada en materia_prima.
        </p>
        <Link to="/admin/inventory-food" className="inline-block px-5 py-2.5 bg-accent text-white rounded-xl font-bold text-sm">
          Ver inventario
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-primary">Registro de Materia Prima</h1>
        <p className="text-slate-500 text-sm">Alta según tabla ER materia_prima + movimiento de entrada.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8">
        {step === 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-primary flex items-center gap-2">
              <Package size={18} /> Detalles
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input placeholder="Nombre *" value={form.nombre} onChange={(e) => updateForm('nombre', e.target.value)} className="px-4 py-3 border rounded-xl text-sm" />
              <input placeholder="Código numérico *" value={form.codigo} onChange={(e) => updateForm('codigo', e.target.value)} className="px-4 py-3 border rounded-xl text-sm" />
              <input placeholder="Categoría" value={form.categoria} onChange={(e) => updateForm('categoria', e.target.value)} className="px-4 py-3 border rounded-xl text-sm" />
              <label className="flex items-center gap-2 text-sm px-2">
                <input type="checkbox" checked={form.requiereRefrigeracion} onChange={(e) => updateForm('requiereRefrigeracion', e.target.checked)} />
                Requiere refrigeración
              </label>
            </div>
            <textarea placeholder="Descripción" value={form.descripcion} onChange={(e) => updateForm('descripcion', e.target.value)} className="w-full px-4 py-3 border rounded-xl text-sm" rows={3} />
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-primary">Stock inicial</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input type="number" placeholder="Cantidad inicial *" value={form.cantidad} onChange={(e) => updateForm('cantidad', e.target.value)} className="px-4 py-3 border rounded-xl text-sm" />
              <input type="number" placeholder="Stock mínimo *" value={form.stockMinimo} onChange={(e) => updateForm('stockMinimo', e.target.value)} className="px-4 py-3 border rounded-xl text-sm" />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4 bg-slate-50 p-6 rounded-xl">
            <h3 className="text-lg font-bold text-primary">Confirmar</h3>
            <p><strong>Nombre:</strong> {form.nombre}</p>
            <p><strong>Código:</strong> {form.codigo}</p>
            <p><strong>Categoría:</strong> {form.categoria || 'General'}</p>
            <p><strong>Stock inicial:</strong> {form.cantidad}</p>
            <p><strong>Stock mínimo:</strong> {form.stockMinimo}</p>
            <p className="flex items-center gap-1 text-accent text-xs font-bold">
              <CircleDot size={12} /> Se creará movimiento tipo entrada
            </p>
          </div>
        )}
      </div>

      <div className="flex justify-between">
        <button onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} className="flex items-center gap-2 px-5 py-2.5 border rounded-xl text-sm disabled:opacity-40">
          <ArrowLeft size={14} /> Anterior
        </button>
        {step < STEPS.length - 1 ? (
          <button onClick={() => setStep(step + 1)} disabled={!canProceed()} className="flex items-center gap-2 px-5 py-2.5 bg-accent text-white rounded-xl text-sm font-bold disabled:opacity-40">
            Siguiente <ArrowRight size={14} />
          </button>
        ) : (
          <button onClick={handleSubmit} className="flex items-center gap-2 px-6 py-2.5 bg-green-600 text-white rounded-xl text-sm font-bold">
            <Check size={14} /> Guardar
          </button>
        )}
      </div>
    </div>
  )
}
