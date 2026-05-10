import { useState } from 'react'
import { createFileRoute, redirect, Link } from '@tanstack/react-router'
import { useAuthStore } from '@/store/auth-store'
import { useAddMaterial, useAddRawMaterial } from '@/application/hooks/use-queries'
import {
  Package,
  ArrowRight,
  ArrowLeft,
  Check,
  AlertCircle,
  CircleDot,
} from 'lucide-react'

export const Route = createFileRoute('/_authenticated/admin/inventory-register')({
  beforeLoad: () => {
    const user = useAuthStore.getState().user
    if (user?.role !== 'admin') throw redirect({ to: '/dashboard' })
  },
  component: InventoryRegisterPage,
})

type ItemType = 'material' | 'raw-material'

interface FormData {
  type: ItemType
  name: string
  code: string
  quantity: string
  unit: string
  minStock: string
  category: string
  supplier: string
  notes: string
}

const STEPS = [
  { label: 'Tipo', description: 'Seleccionar categoría' },
  { label: 'Detalles', description: 'Información del item' },
  { label: 'Stock', description: 'Cantidades y alertas' },
  { label: 'Confirmar', description: 'Revisar y guardar' },
]

function InventoryRegisterPage() {
  const addMaterial = useAddMaterial()
  const addRawMaterial = useAddRawMaterial()

  const [step, setStep] = useState(0)
  const [form, setForm] = useState<FormData>({
    type: 'material',
    name: '',
    code: '',
    quantity: '',
    unit: 'unidades',
    minStock: '',
    category: '',
    supplier: '',
    notes: '',
  })
  const [submitted, setSubmitted] = useState(false)

  const updateForm = (field: keyof FormData, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  const canProceed = () => {
    switch (step) {
      case 0: return true
      case 1: return form.name.trim() !== '' && form.code.trim() !== ''
      case 2: return form.quantity.trim() !== '' && form.minStock.trim() !== ''
      case 3: return true
      default: return false
    }
  }

  const handleSubmit = () => {
    if (form.type === 'material') {
      addMaterial.mutate({
        code: form.code,
        name: form.name,
        stock: Number(form.quantity),
        minStock: Number(form.minStock),
        unit: form.unit,
      })
    } else {
      addRawMaterial.mutate({
        code: form.code,
        name: form.name,
        quantity: Number(form.quantity),
        unit: form.unit,
        minStock: Number(form.minStock),
      })
    }
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto mt-20 text-center space-y-6">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
          <Check size={36} className="text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-primary">Registro Exitoso</h2>
        <p className="text-slate-500 text-sm">
          El item <span className="font-bold text-primary">{form.name}</span> ha sido registrado en el inventario correctamente.
        </p>
        <div className="flex justify-center gap-3">
          <button
            onClick={() => { setSubmitted(false); setStep(0); setForm({ type: 'material', name: '', code: '', quantity: '', unit: 'unidades', minStock: '', category: '', supplier: '', notes: '' }) }}
            className="px-5 py-2.5 bg-accent text-white rounded-xl font-bold text-sm"
          >
            Registrar Otro
          </button>
          <Link to="/admin/inventory-materials" className="px-5 py-2.5 border border-slate-200 rounded-xl font-bold text-sm text-primary hover:bg-slate-50">
            Ver Inventario
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-primary">Registro de Inventario</h1>
        <p className="text-slate-500 text-sm">Complete los pasos para agregar un nuevo item al inventario.</p>
      </div>

      {/* Stepper */}
      <div className="flex items-center justify-between">
        {STEPS.map((s, i) => (
          <div key={i} className="flex items-center">
            <div className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                i < step ? 'bg-green-500 text-white' :
                i === step ? 'bg-accent text-white shadow-lg shadow-accent/30' :
                'bg-slate-100 text-slate-400'
              }`}>
                {i < step ? <Check size={16} /> : i + 1}
              </div>
              <p className={`text-[10px] mt-1.5 font-bold uppercase tracking-wider ${i <= step ? 'text-primary' : 'text-slate-400'}`}>
                {s.label}
              </p>
              <p className="text-[9px] text-slate-400">{s.description}</p>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`w-16 h-0.5 mx-3 rounded ${i < step ? 'bg-green-500' : 'bg-slate-200'}`} />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8">
        {step === 0 && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-primary">Seleccionar Tipo de Item</h3>
            <p className="text-sm text-slate-500">¿Qué tipo de inventario desea registrar?</p>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => updateForm('type', 'material')}
                className={`p-6 rounded-2xl border-2 text-left transition-all ${
                  form.type === 'material' ? 'border-accent bg-accent/5 shadow-md' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 ${
                  form.type === 'material' ? 'bg-accent text-white' : 'bg-slate-100 text-slate-500'
                }`}>
                  <Package size={20} />
                </div>
                <h4 className="font-bold text-primary">Material de Operación</h4>
                <p className="text-xs text-slate-500 mt-1">Utensilios, equipos, servilletas, envases, etc.</p>
                {form.type === 'material' && (
                  <div className="mt-3 flex items-center gap-1 text-accent text-xs font-bold">
                    <CircleDot size={12} /> Seleccionado
                  </div>
                )}
              </button>
              <button
                onClick={() => updateForm('type', 'raw-material')}
                className={`p-6 rounded-2xl border-2 text-left transition-all ${
                  form.type === 'raw-material' ? 'border-accent bg-accent/5 shadow-md' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 ${
                  form.type === 'raw-material' ? 'bg-accent text-white' : 'bg-slate-100 text-slate-500'
                }`}>
                  <AlertCircle size={20} />
                </div>
                <h4 className="font-bold text-primary">Materia Prima</h4>
                <p className="text-xs text-slate-500 mt-1">Alimentos perecederos, ingredientes, líquidos.</p>
                {form.type === 'raw-material' && (
                  <div className="mt-3 flex items-center gap-1 text-accent text-xs font-bold">
                    <CircleDot size={12} /> Seleccionado
                  </div>
                )}
              </button>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-primary">Detalles del Item</h3>
            <p className="text-sm text-slate-500">Ingrese la información básica del producto.</p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Nombre del Item *</label>
                <input
                  value={form.name}
                  onChange={(e) => updateForm('name', e.target.value)}
                  placeholder="e.g. Servilletas biodegradables"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Código *</label>
                <input
                  value={form.code}
                  onChange={(e) => updateForm('code', e.target.value)}
                  placeholder="e.g. MAT-001"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Categoría</label>
                <input
                  value={form.category}
                  onChange={(e) => updateForm('category', e.target.value)}
                  placeholder="e.g. Limpieza / Proteínas"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Proveedor</label>
                <input
                  value={form.supplier}
                  onChange={(e) => updateForm('supplier', e.target.value)}
                  placeholder="e.g. Distribuidora Central"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Notas</label>
              <textarea
                value={form.notes}
                onChange={(e) => updateForm('notes', e.target.value)}
                placeholder="Observaciones opcionales..."
                rows={3}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent outline-none resize-none"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-primary">Cantidades y Alertas</h3>
            <p className="text-sm text-slate-500">Defina el stock inicial y los niveles mínimos de alerta.</p>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Cantidad Inicial *</label>
                <input
                  type="number"
                  value={form.quantity}
                  onChange={(e) => updateForm('quantity', e.target.value)}
                  placeholder="0"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Unidad</label>
                <select
                  value={form.unit}
                  onChange={(e) => updateForm('unit', e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent outline-none bg-white"
                >
                  <option value="unidades">Unidades</option>
                  <option value="kg">Kilogramos (kg)</option>
                  <option value="L">Litros (L)</option>
                  <option value="paquetes">Paquetes</option>
                  <option value="cajas">Cajas</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Stock Mínimo *</label>
                <input
                  type="number"
                  value={form.minStock}
                  onChange={(e) => updateForm('minStock', e.target.value)}
                  placeholder="0"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent outline-none"
                />
              </div>
            </div>
            {form.quantity && form.minStock && (
              <div className="p-4 bg-slate-50 rounded-xl border">
                <p className="text-xs text-slate-500 mb-2 font-bold">Vista previa de alerta:</p>
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${
                    Number(form.quantity) > Number(form.minStock) * 1.5 ? 'bg-green-500' :
                    Number(form.quantity) > Number(form.minStock) ? 'bg-amber-500' : 'bg-red-500'
                  }`} />
                  <span className="text-sm text-primary font-medium">
                    {Number(form.quantity) > Number(form.minStock) * 1.5 ? 'Stock adecuado' :
                     Number(form.quantity) > Number(form.minStock) ? 'Stock bajo — Considerar reposición' : 'Stock crítico — Acción requerida'}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-primary">Confirmar Registro</h3>
            <p className="text-sm text-slate-500">Revise la información antes de guardar.</p>
            <div className="bg-slate-50 rounded-xl border p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Tipo</span>
                  <p className="text-sm font-medium text-primary">{form.type === 'material' ? 'Material de Operación' : 'Materia Prima'}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Código</span>
                  <p className="text-sm font-medium text-primary">{form.code}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Nombre</span>
                  <p className="text-sm font-medium text-primary">{form.name}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Categoría</span>
                  <p className="text-sm font-medium text-primary">{form.category || '—'}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Cantidad</span>
                  <p className="text-sm font-medium text-primary">{form.quantity} {form.unit}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Stock Mínimo</span>
                  <p className="text-sm font-medium text-primary">{form.minStock} {form.unit}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Proveedor</span>
                  <p className="text-sm font-medium text-primary">{form.supplier || '—'}</p>
                </div>
              </div>
              {form.notes && (
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Notas</span>
                  <p className="text-sm text-primary">{form.notes}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={() => setStep(Math.max(0, step - 1))}
          disabled={step === 0}
          className="flex items-center gap-2 px-5 py-2.5 border border-slate-200 rounded-xl text-sm font-medium text-primary hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ArrowLeft size={14} /> Anterior
        </button>
        {step < STEPS.length - 1 ? (
          <button
            onClick={() => setStep(step + 1)}
            disabled={!canProceed()}
            className="flex items-center gap-2 px-5 py-2.5 bg-accent text-white rounded-xl text-sm font-bold hover:bg-accent/90 disabled:opacity-40 disabled:cursor-not-allowed shadow-lg"
          >
            Siguiente <ArrowRight size={14} />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            className="flex items-center gap-2 px-6 py-2.5 bg-green-600 text-white rounded-xl text-sm font-bold hover:bg-green-700 shadow-lg"
          >
            <Check size={14} /> Confirmar y Guardar
          </button>
        )}
      </div>
    </div>
  )
}
