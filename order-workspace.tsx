"use client";

import { useMemo, useState, useTransition } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Activity, ArrowDownUp, CheckCircle2, ChevronDown, Clock3, FilePlus2,
  Filter, LoaderCircle, Plus, Search, ScanEye, X,
} from "lucide-react";
import { createOrder, updateOrderStatus } from "./actions";

type OrderStatus = "draft" | "submitted" | "in_progress" | "ready" | "dispatched" | "completed" | "cancelled";
type OrderType = "single_vision" | "bifocal" | "progressive";

export type WorkspaceOrder = {
  id: string;
  order_number: number;
  order_type: OrderType;
  status: OrderStatus;
  created_at: string;
  customer_name: string;
  customer_phone: string;
  prescription: Record<string, any>;
  lens_details: Record<string, any>;
  frame_details: Record<string, any>;
  lab_instructions: string | null;
};

const statuses: { value: OrderStatus; label: string }[] = [
  { value: "draft", label: "Draft" },
  { value: "submitted", label: "Submitted" },
  { value: "in_progress", label: "In progress" },
  { value: "ready", label: "Ready" },
  { value: "dispatched", label: "Dispatched" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

const orderTypeLabels: Record<OrderType, string> = {
  single_vision: "Single Vision",
  bifocal: "Bifocal",
  progressive: "Progressive",
};

function orderCode(number: number) {
  return `OF-${String(number).padStart(5, "0")}`;
}

function dateLabel(value: string) {
  return new Intl.DateTimeFormat("en", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));
}

function statusClass(status: OrderStatus) {
  return `status-pill status-${status}`;
}

export function OrderWorkspace({ initialOrders, userName }: { initialOrders: WorkspaceOrder[]; userName: string }) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, startTransition] = useTransition();

  const visibleOrders = useMemo(() => initialOrders.filter((order) => {
    const matchesFilter = filter === "all" || order.status === filter;
    const term = search.toLowerCase();
    const matchesSearch = !term ||
      order.customer_name.toLowerCase().includes(term) ||
      order.customer_phone.toLowerCase().includes(term) ||
      orderCode(order.order_number).toLowerCase().includes(term);
    return matchesFilter && matchesSearch;
  }), [initialOrders, filter, search]);

  const inProgress = initialOrders.filter((order) => ["submitted", "in_progress", "ready", "dispatched"].includes(order.status)).length;
  const completed = initialOrders.filter((order) => order.status === "completed").length;

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await createOrder(formData);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setNotice("Order created successfully.");
      setShowForm(false);
      router.refresh();
    });
  }

  function handleStatusChange(orderId: string, status: string) {
    setError("");
    setNotice("");
    startTransition(async () => {
      const result = await updateOrderStatus(orderId, status);
      if (!result.ok) setError(result.error);
      else {
        setNotice("Order status updated.");
        router.refresh();
      }
    });
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="/workspace"><span className="brand-mark"><ScanEye size={19}/></span><span>OPTIFORM</span></a>
        <div className="workspace-user"><span className="user-avatar">{userName.slice(0, 1).toUpperCase()}</span><span>{userName}</span><form action="/auth/signout" method="post"><button className="btn btn-quiet" type="submit">Sign out</button></form></div>
      </header>

      <section className="workspace">
        <div className="workspace-head">
          <div>
            <span className="eyebrow"><Activity size={13}/> OPTICAL ORDER MANAGEMENT</span>
            <h1>Good to see you, {userName}.</h1>
            <p className="muted">Manage customers, prescriptions and laboratory orders from one workspace.</p>
          </div>
          <button className="btn btn-primary" onClick={() => { setShowForm(true); setError(""); setNotice(""); }}><Plus size={17}/> Create new order</button>
        </div>

        {notice && <div className="notice notice-success"><CheckCircle2 size={16}/>{notice}<button onClick={() => setNotice("")} aria-label="Dismiss"><X size={15}/></button></div>}
        {error && <div className="notice notice-error">{error}<button onClick={() => setError("")} aria-label="Dismiss"><X size={15}/></button></div>}

        <div className="stats">
          <div className="stat"><div className="stat-icon"><FilePlus2 size={18}/></div><small>Total orders</small><strong>{initialOrders.length}</strong><span className="muted">All recorded jobs</span></div>
          <div className="stat"><div className="stat-icon"><Clock3 size={18}/></div><small>Active orders</small><strong>{inProgress}</strong><span className="muted">Currently moving through the lab</span></div>
          <div className="stat"><div className="stat-icon"><CheckCircle2 size={18}/></div><small>Completed</small><strong>{completed}</strong><span className="muted">Finished orders</span></div>
        </div>

        <section className="panel order-panel">
          <div className="panel-heading">
            <div><h2>Recent orders</h2><p className="muted">Your latest customer jobs and their current status.</p></div>
            <span className="record-count">{visibleOrders.length} records</span>
          </div>
          <div className="order-toolbar">
            <label className="search-box"><Search size={16}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search customer or order number"/></label>
            <label className="filter-box"><Filter size={15}/><select value={filter} onChange={(e) => setFilter(e.target.value)}><option value="all">All statuses</option>{statuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select><ChevronDown size={14}/></label>
          </div>

          {visibleOrders.length ? <div className="table-wrap"><table className="orders-table"><thead><tr><th>Order</th><th>Customer</th><th>Order type</th><th>Date</th><th>Status</th></tr></thead><tbody>
            {visibleOrders.map((order) => <tr key={order.id}>
              <td><strong className="order-number">{orderCode(order.order_number)}</strong><span className="table-sub">Optical prescription</span></td>
              <td><strong>{order.customer_name || "Customer"}</strong><span className="table-sub">{order.customer_phone || "No phone added"}</span></td>
              <td>{orderTypeLabels[order.order_type]}</td>
              <td>{dateLabel(order.created_at)}</td>
              <td><label className="status-select-wrap"><span className={statusClass(order.status)}>{statuses.find((s) => s.value === order.status)?.label}</span><select aria-label={`Update status for ${orderCode(order.order_number)}`} value={order.status} disabled={busy} onChange={(e) => handleStatusChange(order.id, e.target.value)}>{statuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select><ChevronDown size={12}/></label></td>
            </tr>)}
          </tbody></table></div> : <div className="empty"><div className="empty-icon"><ScanEye size={25}/></div><h2>{initialOrders.length ? "No matching orders" : "Your workspace is ready"}</h2><p className="muted">{initialOrders.length ? "Try another search or status filter." : "Create your first optical order to start managing customer prescriptions and lab work."}</p>{!initialOrders.length && <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={16}/> Create first order</button>}</div>}
        </section>
        <p className="workspace-footnote"><ArrowDownUp size={13}/> Order records are private to your account.</p>
      </section>

      {showForm && <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowForm(false); }}>
        <section className="order-modal" role="dialog" aria-modal="true" aria-labelledby="new-order-title">
          <div className="modal-heading"><div><span className="eyebrow">NEW JOB</span><h2 id="new-order-title">Create optical order</h2><p className="muted">Add customer details and prescription information.</p></div><button className="icon-button" onClick={() => setShowForm(false)} aria-label="Close"><X size={19}/></button></div>
          <form onSubmit={handleCreate}>
            <div className="form-section"><h3>Customer details</h3><div className="form-grid two">
              <label className="field"><span>Customer name *</span><input name="customer_name" required placeholder="Full name"/></label>
              <label className="field"><span>Phone number</span><input name="phone" placeholder="03xx-xxxxxxx"/></label>
            </div></div>
            <div className="form-section"><h3>Order details</h3><div className="form-grid two">
              <label className="field"><span>Lens / order type *</span><select name="order_type" defaultValue="single_vision"><option value="single_vision">Single Vision</option><option value="bifocal">Bifocal</option><option value="progressive">Progressive</option></select></label>
              <label className="field"><span>PD (mm)</span><input name="pd" placeholder="e.g. 63"/></label>
            </div></div>
            <div className="form-section"><h3>Prescription <span className="section-hint">Enter values as written on the prescription</span></h3>
              <div className="rx-table"><div className="rx-head"><span>Eye</span><span>SPH</span><span>CYL</span><span>AXIS</span><span>ADD</span></div>
                <div className="rx-row"><strong>Right (OD)</strong><input name="right_sphere" placeholder="-2.00"/><input name="right_cylinder" placeholder="-0.50"/><input name="right_axis" placeholder="180"/><input name="right_add" placeholder="+1.00"/></div>
                <div className="rx-row"><strong>Left (OS)</strong><input name="left_sphere" placeholder="-1.75"/><input name="left_cylinder" placeholder="-0.25"/><input name="left_axis" placeholder="170"/><input name="left_add" placeholder="+1.00"/></div>
              </div>
            </div>
            <div className="form-section"><h3>Lens and frame</h3><div className="form-grid two">
              <label className="field"><span>Lens material</span><select name="lens_material" defaultValue=""><option value="">Select material</option><option>CR-39</option><option>Polycarbonate</option><option>1.56</option><option>1.60</option><option>1.67</option><option>1.74</option><option>Glass</option></select></label>
              <label className="field"><span>Coating</span><select name="lens_coating" defaultValue=""><option value="">Select coating</option><option>Clear</option><option>Anti-reflective</option><option>Blue cut</option><option>Photochromic</option><option>UV</option><option>Hard coat</option></select></label>
              <label className="field"><span>Tint / colour</span><input name="lens_tint" placeholder="Optional"/></label>
              <label className="field"><span>Frame type / model</span><input name="frame_type" placeholder="e.g. Full rim, model"/></label>
            </div><label className="field"><span>Frame / lab notes</span><textarea name="lab_instructions" rows={3} placeholder="Special instructions for the laboratory..."/></label></div>
            {error && <div className="notice notice-error">{error}</div>}
            <div className="modal-actions"><button type="button" className="btn" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="btn btn-primary" disabled={busy}>{busy ? <LoaderCircle className="spin" size={16}/> : <Plus size={16}/>} Save order</button></div>
          </form>
        </section>
      </div>}
    </main>
  );
}
