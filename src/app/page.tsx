"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Users,
  ShoppingCart,
  History,
  Plus,
  Pencil,
  Trash2,
  Eye,
  DollarSign,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Clock,
  Search,
  X,
  ChevronRight,
} from "lucide-react";

// Types
interface Client {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
  createdAt: string;
  _count?: { sales: number };
}

interface Sale {
  id: string;
  clientId: string;
  description: string;
  amount: number;
  paymentStatus: string;
  amountPaid: number;
  saleDate: string;
  client?: { id: string; name: string; phone: string | null };
}

// Helpers
function formatCurrency(amount: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
  }).format(amount);
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "short",
  });
}

const paymentConfig: Record<string, { color: string; bg: string; label: string; icon: React.ReactNode }> = {
  PAGADO: { color: "text-emerald-700", bg: "bg-emerald-50", label: "Pagado", icon: <CheckCircle2 className="size-4" /> },
  ADEUDADO: { color: "text-red-600", bg: "bg-red-50", label: "Adeudado", icon: <AlertCircle className="size-4" /> },
  PARCIAL: { color: "text-amber-600", bg: "bg-amber-50", label: "Parcial", icon: <Clock className="size-4" /> },
};

// ============== CLIENT FORM DRAWER ==============
function ClientFormDrawer({
  open,
  onOpenChange,
  client,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  client: Client | null;
  onSave: () => void;
}) {
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "", notes: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(client
        ? { name: client.name, phone: client.phone || "", email: client.email || "", address: client.address || "", notes: client.notes || "" }
        : { name: "", phone: "", email: "", address: "", notes: "" }
      );
    }
  }, [client, open]);

  const handleSubmit = async () => {
    if (!form.name.trim()) return;
    setLoading(true);
    try {
      await fetch("/api/clients", {
        method: client ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(client ? { id: client.id, ...form } : form),
      });
      onSave();
      onOpenChange(false);
    } catch { /* silent */ } finally { setLoading(false); }
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[90vh]">
        <DrawerHeader className="text-left">
          <DrawerTitle>{client ? "Editar Cliente" : "Nuevo Cliente"}</DrawerTitle>
          <DrawerDescription>{client ? "Modificá los datos." : "Registrá un nuevo cliente."}</DrawerDescription>
        </DrawerHeader>
        <ScrollArea className="px-4 flex-1 overflow-y-auto">
          <div className="grid gap-5 pb-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Nombre *</Label>
              <Input id="name" placeholder="Nombre del cliente" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-12 text-base" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="phone">Teléfono</Label>
              <Input id="phone" type="tel" placeholder="11 1234-5678" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="h-12 text-base" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="email@ejemplo.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="h-12 text-base" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="address">Dirección</Label>
              <Input id="address" placeholder="Dirección" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="h-12 text-base" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="notes">Notas</Label>
              <Textarea id="notes" placeholder="Notas..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} className="text-base" />
            </div>
          </div>
        </ScrollArea>
        <DrawerFooter>
          <Button onClick={handleSubmit} disabled={!form.name.trim() || loading} className="h-12 text-base font-semibold w-full">
            {loading ? "Guardando..." : client ? "Guardar Cambios" : "Crear Cliente"}
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

// ============== SALE FORM DRAWER ==============
function SaleFormDrawer({
  open,
  onOpenChange,
  clients,
  onSave,
  preselectedClientId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clients: Client[];
  onSave: () => void;
  preselectedClientId?: string;
}) {
  const [form, setForm] = useState({
    clientId: "", description: "", amount: "", paymentStatus: "PAGADO", amountPaid: "", saleDate: new Date().toISOString().split("T")[0],
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setForm({ clientId: preselectedClientId || "", description: "", amount: "", paymentStatus: "PAGADO", amountPaid: "", saleDate: new Date().toISOString().split("T")[0] });
    }
  }, [open, preselectedClientId]);

  const canSubmit = form.clientId && form.description.trim() && form.amount && parseFloat(form.amount) > 0 &&
    (form.paymentStatus !== "PARCIAL" || (form.amountPaid && parseFloat(form.amountPaid) > 0 && parseFloat(form.amountPaid) < parseFloat(form.amount)));

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setLoading(true);
    try {
      await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, amount: parseFloat(form.amount), amountPaid: form.paymentStatus === "PARCIAL" ? parseFloat(form.amountPaid) : undefined }),
      });
      onSave();
      onOpenChange(false);
    } catch { /* silent */ } finally { setLoading(false); }
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[90vh]">
        <DrawerHeader className="text-left">
          <DrawerTitle>Nueva Venta</DrawerTitle>
          <DrawerDescription>Registra una venta.</DrawerDescription>
        </DrawerHeader>
        <ScrollArea className="px-4 flex-1 overflow-y-auto">
          <div className="grid gap-5 pb-4">
            <div className="grid gap-2">
              <Label>Cliente *</Label>
              <Select value={form.clientId} onValueChange={(val) => setForm({ ...form, clientId: val })}>
                <SelectTrigger className="h-12 text-base"><SelectValue placeholder="Seleccionar cliente" /></SelectTrigger>
                <SelectContent>{clients.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Descripción *</Label>
              <Input placeholder="Qué se vendió" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="h-12 text-base" />
            </div>
            <div className="grid gap-2">
              <Label>Monto total *</Label>
              <Input type="number" min="0" step="0.01" placeholder="0.00" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="h-12 text-base text-lg font-semibold" />
            </div>
            <div className="grid gap-2">
              <Label>Estado de pago</Label>
              <div className="grid grid-cols-3 gap-2">
                {(["PAGADO", "ADEUDADO", "PARCIAL"] as const).map((status) => {
                  const cfg = paymentConfig[status];
                  const selected = form.paymentStatus === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setForm({ ...form, paymentStatus: status })}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border-2 py-3 px-2 text-sm font-medium transition-all ${selected ? `${cfg.bg} ${cfg.color} border-current` : "border-border text-muted-foreground"}`}
                    >
                      {cfg.icon}
                      {cfg.label}
                    </button>
                  );
                })}
              </div>
            </div>
            {form.paymentStatus === "PARCIAL" && (
              <div className="grid gap-2">
                <Label>Monto pagado *</Label>
                <Input type="number" min="0" step="0.01" placeholder="0.00" value={form.amountPaid} onChange={(e) => setForm({ ...form, amountPaid: e.target.value })} className="h-12 text-base" />
                {form.amountPaid && parseFloat(form.amountPaid) >= parseFloat(form.amount || "0") && (
                  <p className="text-xs text-red-500">El monto pagado debe ser menor al total.</p>
                )}
              </div>
            )}
            <div className="grid gap-2">
              <Label>Fecha</Label>
              <Input type="date" value={form.saleDate} onChange={(e) => setForm({ ...form, saleDate: e.target.value })} className="h-12 text-base" />
            </div>
          </div>
        </ScrollArea>
        <DrawerFooter>
          <Button onClick={handleSubmit} disabled={!canSubmit || loading} className="h-12 text-base font-semibold w-full">
            {loading ? "Guardando..." : "Registrar Venta"}
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

// ============== CLIENT HISTORY DRAWER ==============
function ClientHistoryDrawer({
  open,
  onOpenChange,
  client,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  client: Client | null;
}) {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loadedForClientId, setLoadedForClientId] = useState<string | null>(null);
  const loading = open && client !== null && loadedForClientId !== client.id;

  useEffect(() => {
    if (open && client && loadedForClientId !== client.id) {
      fetch(`/api/sales?clientId=${client.id}`)
        .then((res) => res.json())
        .then((data) => { setSales(data); setLoadedForClientId(client.id); });
    }
  }, [open, client, loadedForClientId]);

  const totalSales = sales.reduce((a, s) => a + s.amount, 0);
  const totalPaid = sales.reduce((a, s) => a + s.amountPaid, 0);

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[90vh]">
        <DrawerHeader className="text-left">
          <DrawerTitle>{client?.name}</DrawerTitle>
          <DrawerDescription>{client?.phone || ""}{client?.email ? ` · ${client.email}` : ""}</DrawerDescription>
        </DrawerHeader>
        {/* Summary */}
        <div className="grid grid-cols-3 gap-2 px-4">
          <div className="rounded-xl bg-muted/60 p-3 text-center">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Total</p>
            <p className="text-sm font-bold mt-0.5">{formatCurrency(totalSales)}</p>
          </div>
          <div className="rounded-xl bg-emerald-50 p-3 text-center">
            <p className="text-[10px] text-emerald-600 uppercase tracking-wider font-medium">Cobrado</p>
            <p className="text-sm font-bold mt-0.5 text-emerald-700">{formatCurrency(totalPaid)}</p>
          </div>
          <div className="rounded-xl bg-red-50 p-3 text-center">
            <p className="text-[10px] text-red-500 uppercase tracking-wider font-medium">Debe</p>
            <p className="text-sm font-bold mt-0.5 text-red-600">{formatCurrency(totalSales - totalPaid)}</p>
          </div>
        </div>
        {/* List */}
        <ScrollArea className="flex-1 px-4 mt-3">
          <div className="pb-4 space-y-2">
            {loading ? (
              <div className="flex items-center justify-center py-12 text-muted-foreground">Cargando...</div>
            ) : sales.length === 0 ? (
              <div className="flex items-center justify-center py-12 text-muted-foreground text-sm">Sin ventas.</div>
            ) : sales.map((sale) => {
              const cfg = paymentConfig[sale.paymentStatus];
              return (
                <div key={sale.id} className="rounded-xl border bg-card p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{sale.description}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{formatDate(sale.saleDate)}</p>
                    </div>
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${cfg.bg} ${cfg.color}`}>
                      {cfg.icon}{cfg.label}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between mt-2 pt-2 border-t border-border/50">
                    <span className="text-base font-bold">{formatCurrency(sale.amount)}</span>
                    {sale.paymentStatus !== "ADEUDADO" && (
                      <span className="text-xs text-muted-foreground">Pagó: <span className="text-emerald-700 font-medium">{formatCurrency(sale.amountPaid)}</span></span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </DrawerContent>
    </Drawer>
  );
}

// ============== DELETE CONFIRM DIALOG ==============
function DeleteDialog({ open, onOpenChange, title, description, onConfirm, loading }: {
  open: boolean; onOpenChange: (o: boolean) => void; title: string; description: string; onConfirm: () => void; loading: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[calc(100vw-2rem)] mx-auto rounded-2xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-row gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1 h-12">Cancelar</Button>
          <Button variant="destructive" onClick={onConfirm} disabled={loading} className="flex-1 h-12">Eliminar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ============== MAIN APP ==============
type Tab = "clientes" | "ventas" | "historial";

export default function Home() {
  const { toast } = useToast();
  const [clients, setClients] = useState<Client[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("clientes");

  const [clientDrawerOpen, setClientDrawerOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [saleDrawerOpen, setSaleDrawerOpen] = useState(false);
  const [preselectedClientId, setPreselectedClientId] = useState<string | undefined>();
  const [historyClient, setHistoryClient] = useState<Client | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ type: "client" | "sale"; id: string; name: string } | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [historyFilter, setHistoryFilter] = useState("all");
  const [showSearch, setShowSearch] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [c, s] = await Promise.all([fetch("/api/clients"), fetch("/api/sales")]);
      setClients(await c.json());
      const salesData = await s.json();
      setSales(salesData);
    } catch { toast({ title: "Error al cargar datos", variant: "destructive" }); }
    finally { setLoading(false); }
  }, [toast]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSaveClient = () => { setEditingClient(null); fetchData(); toast({ title: "Cliente guardado" }); };
  const handleEditClient = (c: Client) => { setEditingClient(c); setClientDrawerOpen(true); };
  const handleNewSale = (clientId?: string) => { setPreselectedClientId(clientId); setSaleDrawerOpen(true); };
  const handleSaveSale = () => { fetchData(); toast({ title: "Venta registrada" }); };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await fetch(`/${deleteTarget.type === "client" ? "api/clients" : "api/sales"}?id=${deleteTarget.id}`, { method: "DELETE" });
      setDeleteTarget(null);
      fetchData();
      toast({ title: "Eliminado" });
    } catch { toast({ title: "Error al eliminar", variant: "destructive" }); }
    finally { setDeleteLoading(false); }
  };

  // Stats
  const totalRevenue = sales.reduce((a, s) => a + s.amount, 0);
  const totalCollected = sales.reduce((a, s) => a + s.amountPaid, 0);
  const totalDebt = totalRevenue - totalCollected;
  const debtCount = sales.filter((s) => s.paymentStatus !== "PAGADO").length;

  // Filters
  const filteredClients = clients.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) || (c.phone && c.phone.includes(search)) || (c.email && c.email.toLowerCase().includes(search.toLowerCase()))
  );
  const filteredSales = sales.filter((s) =>
    s.description.toLowerCase().includes(search.toLowerCase()) || (s.client?.name && s.client.name.toLowerCase().includes(search.toLowerCase()))
  );
  const filteredHistory = historyFilter === "all" ? sales : sales.filter((s) => s.clientId === historyFilter);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <div className="size-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* ===== HEADER ===== */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 pt-[env(safe-area-inset-top)]">
        <div className="flex items-center justify-between h-14">
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">C</div>
            <h1 className="text-lg font-bold tracking-tight">Cuenta</h1>
          </div>
          {tab !== "historial" ? (
            <Button
              variant="ghost"
              size="icon"
              className="size-10"
              onClick={() => { setShowSearch(!showSearch); setSearch(""); }}
            >
              {showSearch ? <X className="size-5" /> : <Search className="size-5" />}
            </Button>
          ) : <div className="w-10" />}
        </div>

        {/* Search bar */}
        {showSearch && tab !== "historial" && (
          <div className="pb-3 -mt-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder={tab === "clientes" ? "Buscar cliente..." : "Buscar venta..."}
                className="pl-9 h-10 text-base rounded-xl bg-slate-100 border-0 focus-visible:ring-1"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                autoFocus
              />
            </div>
          </div>
        )}

        {/* History filter */}
        {tab === "historial" && (
          <div className="pb-3 -mt-1">
            <Select value={historyFilter} onValueChange={setHistoryFilter}>
              <SelectTrigger className="h-10 rounded-xl bg-slate-100 border-0 text-base">
                <SelectValue placeholder="Todos los clientes" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los clientes</SelectItem>
                {clients.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        )}
      </header>

      {/* ===== MAIN CONTENT ===== */}
      <main className="flex-1 px-4 pt-4 pb-24">
        {/* Stats - compact strip */}
        <div className="grid grid-cols-4 gap-2 mb-5">
          <div className="rounded-xl bg-white p-2.5 text-center shadow-sm border border-slate-100">
            <Users className="size-4 mx-auto text-emerald-600 mb-0.5" />
            <p className="text-base font-bold">{clients.length}</p>
            <p className="text-[10px] text-muted-foreground">Clientes</p>
          </div>
          <div className="rounded-xl bg-white p-2.5 text-center shadow-sm border border-slate-100">
            <ShoppingCart className="size-4 mx-auto text-teal-600 mb-0.5" />
            <p className="text-base font-bold">{sales.length}</p>
            <p className="text-[10px] text-muted-foreground">Ventas</p>
          </div>
          <div className="rounded-xl bg-white p-2.5 text-center shadow-sm border border-slate-100">
            <DollarSign className="size-4 mx-auto text-green-600 mb-0.5" />
            <p className="text-sm font-bold text-green-700">{formatCurrency(totalCollected)}</p>
            <p className="text-[10px] text-muted-foreground">Cobrado</p>
          </div>
          <div className="rounded-xl bg-white p-2.5 text-center shadow-sm border border-slate-100">
            <AlertCircle className="size-4 mx-auto text-red-500 mb-0.5" />
            <p className="text-sm font-bold text-red-600">{formatCurrency(totalDebt)}</p>
            <p className="text-[10px] text-muted-foreground">Adeudado{debtCount > 0 ? ` (${debtCount})` : ""}</p>
          </div>
        </div>

        {/* ===== CLIENTES ===== */}
        {tab === "clientes" && (
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-slate-800">Clientes</h2>
              <Button variant="ghost" size="sm" onClick={() => { setEditingClient(null); setClientDrawerOpen(true); }} className="gap-1 text-emerald-600">
                <Plus className="size-4" /> Nuevo
              </Button>
            </div>
            {filteredClients.length === 0 ? (
              <div className="flex flex-col items-center py-16 text-muted-foreground">
                <Users className="size-10 opacity-20 mb-2" />
                <p className="text-sm">{search ? "Sin resultados" : "Sin clientes"}</p>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredClients.map((client) => (
                  <div key={client.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 active:scale-[0.98] transition-transform">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        className="flex-1 min-w-0 text-left"
                        onClick={() => setHistoryClient(client)}
                      >
                        <div className="flex items-center gap-3">
                          <div className="size-10 rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center text-emerald-700 font-bold text-sm shrink-0">
                            {client.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-sm truncate">{client.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{client.phone || client.email || "Sin contacto"}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 mt-2.5 ml-[52px]">
                          <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">
                            {client._count?.sales || 0} venta{(client._count?.sales || 0) !== 1 ? "s" : ""}
                          </span>
                          <ChevronRight className="size-3.5 text-muted-foreground/50" />
                        </div>
                      </button>
                      <div className="flex gap-1 shrink-0">
                        <Button variant="ghost" size="icon" className="size-9" onClick={() => handleNewSale(client.id)} title="Nueva venta">
                          <Plus className="size-4 text-emerald-600" />
                        </Button>
                        <Button variant="ghost" size="icon" className="size-9" onClick={() => handleEditClient(client)} title="Editar">
                          <Pencil className="size-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="size-9" onClick={() => setDeleteTarget({ type: "client", id: client.id, name: client.name })} title="Eliminar">
                          <Trash2 className="size-4 text-red-400" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ===== VENTAS ===== */}
        {tab === "ventas" && (
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-slate-800">Ventas</h2>
              <Button variant="ghost" size="sm" onClick={() => handleNewSale()} className="gap-1 text-emerald-600">
                <Plus className="size-4" /> Nueva
              </Button>
            </div>
            {filteredSales.length === 0 ? (
              <div className="flex flex-col items-center py-16 text-muted-foreground">
                <ShoppingCart className="size-10 opacity-20 mb-2" />
                <p className="text-sm">{search ? "Sin resultados" : "Sin ventas"}</p>
                {clients.length === 0 && <p className="text-xs mt-1">Creá un cliente primero</p>}
              </div>
            ) : (
              <div className="space-y-2">
                {filteredSales.map((sale) => {
                  const cfg = paymentConfig[sale.paymentStatus];
                  return (
                    <div key={sale.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-sm truncate">{sale.description}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{sale.client?.name} · {formatDate(sale.saleDate)}</p>
                        </div>
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold shrink-0 ${cfg.bg} ${cfg.color}`}>
                          {cfg.icon}{cfg.label}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between mt-3 pt-3 border-t border-slate-100">
                        <span className="text-lg font-bold">{formatCurrency(sale.amount)}</span>
                        <div className="flex items-center gap-2">
                          {sale.paymentStatus !== "ADEUDADO" && (
                            <span className="text-xs text-muted-foreground">Pagó: <span className="text-emerald-700 font-medium">{formatCurrency(sale.amountPaid)}</span></span>
                          )}
                          {sale.paymentStatus !== "PAGADO" && (
                            <span className="text-xs font-semibold text-red-500">Falta: {formatCurrency(sale.amount - sale.amountPaid)}</span>
                          )}
                          <Button variant="ghost" size="icon" className="size-8" onClick={() => setDeleteTarget({ type: "sale", id: sale.id, name: sale.description })}>
                            <Trash2 className="size-3.5 text-red-400" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ===== HISTORIAL ===== */}
        {tab === "historial" && (
          <section>
            <h2 className="text-base font-semibold text-slate-800 mb-3">Historial</h2>
            {/* Summary strip */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="rounded-xl bg-muted/60 p-3 text-center">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Ventas</p>
                <p className="text-sm font-bold mt-0.5">{formatCurrency(filteredHistory.reduce((a, s) => a + s.amount, 0))}</p>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3 text-center">
                <p className="text-[10px] text-emerald-600 uppercase tracking-wider font-medium">Cobrado</p>
                <p className="text-sm font-bold mt-0.5 text-emerald-700">{formatCurrency(filteredHistory.reduce((a, s) => a + s.amountPaid, 0))}</p>
              </div>
              <div className="rounded-xl bg-red-50 p-3 text-center">
                <p className="text-[10px] text-red-500 uppercase tracking-wider font-medium">Adeudado</p>
                <p className="text-sm font-bold mt-0.5 text-red-600">{formatCurrency(filteredHistory.reduce((a, s) => a + (s.amount - s.amountPaid), 0))}</p>
              </div>
            </div>
            {filteredHistory.length === 0 ? (
              <div className="flex flex-col items-center py-16 text-muted-foreground">
                <History className="size-10 opacity-20 mb-2" />
                <p className="text-sm">Sin ventas{historyFilter !== "all" ? " para este cliente" : ""}</p>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredHistory.map((sale) => {
                  const cfg = paymentConfig[sale.paymentStatus];
                  return (
                    <div key={sale.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-sm truncate">{sale.description}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{sale.client?.name} · {formatDate(sale.saleDate)}</p>
                        </div>
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold shrink-0 ${cfg.bg} ${cfg.color}`}>
                          {cfg.icon}{cfg.label}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between mt-3 pt-3 border-t border-slate-100">
                        <span className="text-lg font-bold">{formatCurrency(sale.amount)}</span>
                        <div className="text-right space-y-0.5">
                          <p className="text-xs text-muted-foreground">Cobrado: <span className="text-emerald-700 font-medium">{formatCurrency(sale.amountPaid)}</span></p>
                          <p className={`text-xs font-semibold ${(sale.amount - sale.amountPaid) > 0 ? "text-red-500" : "text-muted-foreground"}`}>
                            Saldo: {formatCurrency(sale.amount - sale.amountPaid)}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>

      {/* ===== FAB ===== */}
      <button
        onClick={() => handleNewSale()}
        className="fixed bottom-20 right-4 z-30 size-14 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/30 flex items-center justify-center active:scale-90 transition-transform"
        aria-label="Nueva venta"
      >
        <Plus className="size-6" />
      </button>

      {/* ===== BOTTOM NAV ===== */}
      <nav className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-3 h-16 max-w-md mx-auto">
          {([["clientes", Users, "Clientes"], ["ventas", ShoppingCart, "Ventas"], ["historial", History, "Historial"]] as const).map(([key, Icon, label]) => (
            <button
              key={key}
              onClick={() => { setTab(key as Tab); setShowSearch(false); setSearch(""); }}
              className={`flex flex-col items-center justify-center gap-0.5 transition-colors ${tab === key ? "text-emerald-600" : "text-muted-foreground"}`}
            >
              <Icon className="size-5" strokeWidth={tab === key ? 2.5 : 2} />
              <span className="text-[10px] font-medium">{label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* ===== DRAWERS ===== */}
      <ClientFormDrawer open={clientDrawerOpen} onOpenChange={setClientDrawerOpen} client={editingClient} onSave={handleSaveClient} />
      <SaleFormDrawer open={saleDrawerOpen} onOpenChange={setSaleDrawerOpen} clients={clients} onSave={handleSaveSale} preselectedClientId={preselectedClientId} />
      <ClientHistoryDrawer open={!!historyClient} onOpenChange={(o) => { if (!o) setHistoryClient(null); }} client={historyClient} />

      <DeleteDialog
        open={!!deleteTarget}
        onOpenChange={(o) => { if (!o) setDeleteTarget(null); }}
        title={`Eliminar ${deleteTarget?.type === "client" ? "cliente" : "venta"}`}
        description={`¿Eliminás "${deleteTarget?.name}"?${deleteTarget?.type === "client" ? " Se borran sus ventas también." : ""}`}
        onConfirm={handleDelete}
        loading={deleteLoading}
      />
    </div>
  );
}