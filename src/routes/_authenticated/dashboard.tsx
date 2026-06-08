import { createFileRoute, Link } from "@tanstack/react-router";
import { useAuthStore } from "@/store/auth-store";
import {
  useMateriaPrimaInventario,
  useHorarios,
  useRegistrosComida,
  useMenus,
} from "@/application/hooks/use-queries";
import { getEstadoStock } from "@/domain/models/materia-prima";
import {
  ESTIMATED_DAILY_CAPACITY,
  toRegistrosEnriquecidos,
} from "@/lib/report-utils";
import { getNavForRole, getUseCaseDescription } from "@/lib/role-access";
import { TIPO_COMIDA_LABELS } from "@/domain/models/tipo-comida";
import {
  TrendingUp,
  AlertTriangle,
  Clock,
  ArrowRight,
  ExternalLink,
  ClipboardList,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: DashboardPage,
});

function DashboardPage() {
  const { user } = useAuthStore();
  const { data: inventario } = useMateriaPrimaInventario();
  const { data: horarios } = useHorarios();
  const { data: registros } = useRegistrosComida();
  const { data: menus } = useMenus();

  if (!user) return null;

  const isAdmin = user.rol === "admin";
  const today = new Date().toISOString().split("T")[0];
  const quickLinks = getNavForRole(user.rol).filter(
    (item) => item.to !== "/dashboard",
  );

  const registrosEnriquecidos = toRegistrosEnriquecidos(
    registros || [],
    menus || [],
    horarios || [],
  );
  const lowStockItems =
    inventario?.filter(
      (m) => getEstadoStock(m.stockActual, m.stockMinimo) !== "ok",
    ) || [];

  const todayRecords = registrosEnriquecidos.filter((r) => r.fecha === today);
  const totalServedToday = todayRecords.reduce((sum, r) => sum + r.cantidad, 0);
  const capacityPercent = Math.min(
    100,
    Math.round((totalServedToday / ESTIMATED_DAILY_CAPACITY) * 100),
  );

  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  const activeHorario = horarios?.find(
    (h) =>
      h.estado === "activo" &&
      currentTime >= h.horaInicio &&
      currentTime <= h.horaFin,
  );
  const nextHorario = horarios?.find(
    (h) => h.estado === "activo" && currentTime < h.horaInicio,
  );

  const displayTime =
    activeHorario?.horaInicio || nextHorario?.horaInicio || "—";
  const displayLabel = activeHorario
    ? `${TIPO_COMIDA_LABELS[activeHorario.tipoComida]} en curso`
    : nextHorario
      ? `Próximo turno: ${TIPO_COMIDA_LABELS[nextHorario.tipoComida]}`
      : "Sin servicio activo";

  return (
    <div className="space-y-6">
      <section className="relative h-40 md:h-44 w-full rounded-2xl overflow-hidden shadow-md">
        <img
          src="https://images.unsplash.com/photo-1567521464027-f127ff144326?w=1200&q=80"
          alt="Comedor corporativo"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-primary/30 blur-sm" />
        <div className="relative z-10 h-full flex flex-col justify-end p-6 md:p-8">
          <h2 className="text-white text-xl md:text-2xl font-bold mb-1">
            Panel de Operaciones
          </h2>
        </div>
      </section>

      <div className="grid grid-cols-12 gap-4">
        {quickLinks.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className="col-span-12 sm:col-span-6 lg:col-span-4 xl:col-span-3 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-start gap-4 hover:shadow-md transition-all group"
          >
            <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary transition-colors">
              <link.icon
                className="text-primary group-hover:text-white transition-colors"
                size={20}
              />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-primary text-sm">{link.label}</h3>
              <p className="text-muted-foreground text-xs mt-1 line-clamp-2">
                {link.useCase
                  ? getUseCaseDescription(link.useCase, user.rol)
                  : ""}
              </p>
            </div>
          </Link>
        ))}
      </div>

      <div
        className={`grid grid-cols-1 gap-4 ${isAdmin ? "md:grid-cols-2 xl:grid-cols-4" : "md:grid-cols-3"}`}
      >
        <div className="bg-white border border-slate-300 p-6 rounded-2xl shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
              Actividad Diaria
            </span>
            <TrendingUp size={18} className="text-accent" />
          </div>
          <p className="text-3xl md:text-4xl font-bold text-primary">
            {totalServedToday}
          </p>
          <p className="text-slate-500 text-sm mt-1">Comidas registradas hoy</p>
          <div className="mt-4 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-primary h-full rounded-full"
              style={{ width: `${capacityPercent}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
            {capacityPercent}% de la capacidad estimada (
            {ESTIMATED_DAILY_CAPACITY})
          </p>
        </div>

        {isAdmin && (
          <div className="bg-white border border-slate-300 p-6 rounded-2xl shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                Alerta de Stock
              </span>
              <AlertTriangle size={18} className="text-amber-500" />
            </div>
            <div className="flex gap-2 flex-wrap mb-3">
              {lowStockItems.length > 0 ? (
                lowStockItems.slice(0, 3).map((item) => (
                  <span
                    key={item.idMateriaPrima}
                    className="bg-accent/10 text-accent px-3 py-1 rounded-full text-[11px] font-bold uppercase"
                  >
                    {item.nombre.split(" ")[0]}
                  </span>
                ))
              ) : (
                <span className="text-stock-ok text-sm font-medium">
                  Todo en orden
                </span>
              )}
            </div>
            {lowStockItems.length > 0 && (
              <Link
                to="/admin/inventory-food"
                className="mt-3 flex items-center gap-1 text-accent text-xs font-bold hover:underline"
              >
                Ver inventario <ExternalLink size={12} />
              </Link>
            )}
          </div>
        )}

        <div className="bg-white border border-slate-300 p-6 rounded-2xl shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
              Registros Hoy
            </span>
            <ClipboardList size={18} className="text-primary" />
          </div>
          <p className="text-3xl md:text-4xl font-bold text-primary">
            {todayRecords.length}
          </p>
          <p className="text-slate-500 text-sm mt-1">
            Registros por departamento
          </p>
          <Link
            to="/supervisor/daily-record"
            className="mt-4 flex items-center gap-1 text-accent text-xs font-bold hover:underline"
          >
            Control de salida <ArrowRight size={12} />
          </Link>
        </div>

        <div className="bg-white border border-slate-300 p-6 rounded-2xl shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
              Horario Servicio
            </span>
            {activeHorario ? (
              <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                En servicio
              </span>
            ) : (
              <Clock size={16} className="text-slate-300" />
            )}
          </div>
          <p className="text-3xl md:text-4xl font-bold text-accent">
            {displayTime !== "—"
              ? displayTime.replace(/^(\d{2}):(\d{2})$/, (_, h, m) => {
                  const hr = parseInt(h);
                  return `${hr > 12 ? hr - 12 : hr || 12}:${m} ${hr >= 12 ? "PM" : "AM"}`;
                })
              : "—"}
          </p>
          <p className="text-slate-500 text-sm mt-1">{displayLabel}</p>
        </div>
      </div>
    </div>
  );
}
