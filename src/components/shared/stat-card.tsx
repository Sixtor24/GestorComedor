import { cn } from '@/lib/utils'
import { LucideIcon } from 'lucide-react'

interface StatCardProps {
  label: string
  value: string | number
  icon?: LucideIcon
  trend?: string
  className?: string
}

export function StatCard({ label, value, icon: Icon, trend, className }: StatCardProps) {
  return (
    <div className={cn('bg-white rounded-2xl border border-slate-100 shadow-sm p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold text-primary mt-1 tabular-nums">{value}</p>
          {trend && <p className="text-xs text-muted-foreground mt-1">{trend}</p>}
        </div>
        {Icon && (
          <div className="w-9 h-9 rounded-lg bg-primary/8 flex items-center justify-center">
            <Icon size={18} className="text-primary" />
          </div>
        )}
      </div>
    </div>
  )
}
