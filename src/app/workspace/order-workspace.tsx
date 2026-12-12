
"use client";

import { useMemo, useState, useTransition } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Activity, ArrowDownUp, CheckCircle2, ChevronDown, Clock3,
  FilePlus2, Filter, LoaderCircle, Plus, Search, ScanEye,
  X, Pencil, Trash2, Eye, Sparkles, RefreshCw,
} from "lucide-react";
import {
  createOrder, updateOrderStatus, updateOrder, deleteOrder,
} from "./actions";

type OrderStatus =
  | "draft" | "submitted" | "in_progress" | "ready"
  | "dispatched" | "completed" | "cancelled";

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
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function statusClass(status: OrderStatus) {
  return `status-pill status-${status}`;
}

function fieldValue(object: Record<string, any> | undefined, key: string) {
  return object?.[key] ?? "";
}

function displayValue(value: any) {
  return value === null || value === undefined || value === ""
    ? "—"
    : String(value);
}

export function OrderWorkspace({
  initialOrders,
  userName,
}: {
  initialOrders: WorkspaceOrder[];
  userName: string;
}) {
  const router = useRouter();

  const [showForm, setShowForm] = useState(false);
  const [editingOrder, setEditingOrder] = useState<WorkspaceOrder | null>(null);
  const [viewingOrder, setViewingOrder] = useState<WorkspaceOrder | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, startTransition] = useTransition();

  const visibleOrders = useMemo(() => {
    return initialOrders.filter((order) => {
      const matchesFilter = filter === "all" || order.status === filter;
      const term = search.toLowerCase();

      const matchesSearch =
        !term ||
        order.customer_name.toLowerCase().includes(term) ||
        order.customer_phone.toLowerCase().includes(term) ||
        orderCode(order.order_number).toLowerCase().includes(term);

      return matchesFilter && matchesSearch;
    });
  }, [initialOrders, filter, search]);

  const inProgress = initialOrders.filter((order) =>
    ["submitted", "in_progress", "ready", "dispatched"].includes(order.status)
  ).length;

  const completed = initialOrders.filter(
    (order) => order.status === "completed"
  ).length;

  function openCreate() {
    setViewingOrder(null);
    setEditingOrder(null);
    setShowForm(true);
    setError("");
    setNotice("");
  }

  function openEdit(order: WorkspaceOrder) {
    setViewingOrder(null);
    setEditingOrder(order);
    setShowForm(true);
    setError("");
    setNotice("");
  }

  function closeForm() {
    if (busy) return;
    setShowForm(false);
    setEditingOrder(null);
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      try {
        const result = editingOrder
          ? await updateOrder(formData)
          : await createOrder(formData);

        if (!result.ok) {
          setError(result.error);
          return;
        }

        setNotice(
          editingOrder
            ? "Order updated successfully."
            : "Order created successfully."
        );

        setShowForm(false);
        setEditingOrder(null);
        router.refresh();
      } catch {
        setError("Something went wrong. Please try again.");
      }
    });
  }

  function handleStatusChange(orderId: string, status: string) {
    setError("");
    setNotice("");

    startTransition(async () => {
      try {
        const result = await updateOrderStatus(orderId, status);

        if (!result.ok) {
          setError(result.error);
        } else {
          setNotice("Order status updated.");
          router.refresh();
        }
      } catch {
        setError("Unable to update order status.");
      }
    });
  }

  function handleDelete(order: WorkspaceOrder) {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete ${orderCode(order.order_number)}? This action cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setNotice("");

    startTransition(async () => {
      try {
        const result = await deleteOrder(order.id);

        if (!result.ok) {
          setError(result.error);
        } else {
          setNotice(`${orderCode(order.order_number)} deleted successfully.`);
          setViewingOrder(null);
          setShowForm(false);
          setEditingOrder(null);
          router.refresh();
        }
      } catch {
        setError("Unable to delete this order.");
      }
    });
  }

  return (
    <main className="shell workspace-shell">
      <header className="topbar">
        <a className="brand" href="/workspace">
          <span className="brand-mark"><ScanEye size={19} /></span>
          <span>OPTIFORM</span>
        </a>

        <div className="workspace-user">
          <span className="user-avatar">
            {userName.slice(0, 1).toUpperCase()}
          </span>
          <span>{userName}</span>
          <form action="/auth/signout" method="post">
            <button className="btn btn-quiet" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </header>

      <section className="workspace">
        <div className="workspace-head">
          <div>
            <span className="eyebrow">
              <Activity size={13} /> OPTICAL ORDER MANAGEMENT
            </span>
            <h1>
              Welcome back, <span className="gradient-text">{userName}.</span>
            </h1>
            <p className="muted">
              Your optical business, organized in one intelligent workspace.
            </p>
          </div>

          <button
            className="btn btn-primary"
            onClick={openCreate}
            disabled={busy}
          >
            <Plus size={17} /> Create new order
          </button>
        </div>

        <div className="dashboard-intro">
          <div>
            <Sparkles size={17} />
            <span>YOUR OPTICAL BUSINESS OVERVIEW</span>
          </div>
          <span>Live account records</span>
        </div>

        {notice && (
          <div className="notice notice-success">
            <CheckCircle2 size={16} /> {notice}
            <button onClick={() => setNotice("")} aria-label="Dismiss">
              <X size={15} />
            </button>
          </div>
        )}

        {error && (
          <div className="notice notice-error">
            {error}
            <button onClick={() => setError("")} aria-label="Dismiss">
              <X size={15} />
            </button>
          </div>
        )}

        <div className="stats">
          <div className="stat premium-stat">
            <div className="stat-icon"><FilePlus2 size={19} /></div>
            <small>Total orders</small>
            <strong>{initialOrders.length}</strong>
            <span className="muted">All recorded jobs</span>
          </div>

          <div className="stat premium-stat">
            <div className="stat-icon"><Clock3 size={19} /></div>
            <small>Active orders</small>
            <strong>{inProgress}</strong>
            <span className="muted">Moving through the lab</span>
          </div>

          <div className="stat premium-stat">
            <div className="stat-icon"><CheckCircle2 size={19} /></div>
            <small>Completed</small>
            <strong>{completed}</strong>
            <span className="muted">Finished orders</span>
          </div>
        </div>

        <section className="panel order-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent orders</h2>
              <p className="muted">
                Manage customer jobs and laboratory progress.
              </p>
            </div>
            <span className="record-count">
              {visibleOrders.length} records
            </span>
          </div>

          <div className="order-toolbar">
            <label className="search-box">
              <Search size={16} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search customer or order number"
              />
            </label>

            <label className="filter-box">
              <Filter size={15} />
              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
              >
                <option value="all">All statuses</option>
                {statuses.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} />
            </label>

            <button
              className="btn btn-quiet refresh-button"
              onClick={() => router.refresh()}
              title="Refresh orders"
              disabled={busy}
            >
              <RefreshCw size={15} />
            </button>
          </div>

          {visibleOrders.length ? (
            <div className="table-wrap">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Order type</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {visibleOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <strong className="order-number">
                          {orderCode(order.order_number)}
                        </strong>
                        <span className="table-sub">
                          Optical prescription
                        </span>
                      </td>

                      <td>
                        <strong>{order.customer_name || "Customer"}</strong>
                        <span className="table-sub">
                          {order.customer_phone || "No phone added"}
                        </span>
                      </td>

                      <td>{orderTypeLabels[order.order_type]}</td>
                      <td>{dateLabel(order.created_at)}</td>

                      <td>
                        <label className="status-select-wrap">
                          <span className={statusClass(order.status)}>
                            {statuses.find(
                              (item) => item.value === order.status
                            )?.label}
                          </span>

                          <select
                            aria-label={`Update status for ${orderCode(order.order_number)}`}
                            value={order.status}
                            disabled={busy}
                            onChange={(event) =>
                              handleStatusChange(order.id, event.target.value)
                            }
                          >
                            {statuses.map((item) => (
                              <option key={item.value} value={item.value}>
                                {item.label}
                              </option>
                            ))}
                          </select>
                          <ChevronDown size={12} />
                        </label>
                      </td>

                      <td>
                        <div className="order-actions">
                          <button
                            className="action-button"
                            title="View order"
                            onClick={() => setViewingOrder(order)}
                          >
                            <Eye size={15} />
                          </button>

                          <button
                            className="action-button"
                            title="Edit order"
                            onClick={() => openEdit(order)}
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            className="action-button delete-action"
                            title="Delete order"
                            disabled={busy}
                            onClick={() => handleDelete(order)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty">
              <div className="empty-icon"><ScanEye size={25} /></div>
              <h2>
                {initialOrders.length
                  ? "No matching orders"
                  : "Your workspace is ready"}
              </h2>
              <p className="muted">
                {initialOrders.length
                  ? "Try another search or status filter."
                  : "Create your first optical order to start managing customer prescriptions and laboratory work."}
              </p>

              {!initialOrders.length && (
                <button className="btn btn-primary" onClick={openCreate}>
                  <Plus size={16} /> Create first order
                </button>
              )}
            </div>
          )}
        </section>

        <p className="workspace-footnote">
          <ArrowDownUp size={13} /> Order records are private to your account.
        </p>
      </section>

      {showForm && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <section
            className="order-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-modal-title"
          >
            <div className="modal-heading">
              <div>
                <span className="eyebrow">
                  {editingOrder ? "EDIT JOB" : "NEW JOB"}
                </span>
                <h2 id="order-modal-title">
                  {editingOrder
                    ? `Edit ${orderCode(editingOrder.order_number)}`
                    : "Create optical order"}
                </h2>
                <p className="muted">
                  Manage customer details and prescription information.
                </p>
              </div>

              <button
                className="icon-button"
                onClick={closeForm}
                aria-label="Close"
                disabled={busy}
              >
                <X size={19} />
              </button>
            </div>

            <form
              key={editingOrder?.id ?? "new"}
              onSubmit={handleSave}
            >
              {editingOrder && (
                <input
                  type="hidden"
                  name="order_id"
                  value={editingOrder.id}
                />
              )}

              <div className="form-section">
                <h3>Customer details</h3>
                <div className="form-grid two">
                  <label className="field">
                    <span>Customer name *</span>
                    <input
                      name="customer_name"
                      required
                      defaultValue={editingOrder?.customer_name ?? ""}
                      placeholder="Full name"
                    />
                  </label>

                  <label className="field">
                    <span>Phone number</span>
                    <input
                      name="phone"
                      defaultValue={editingOrder?.customer_phone ?? ""}
                      placeholder="03xx-xxxxxxx"
                    />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>Order details</h3>
                <div className="form-grid two">
                  <label className="field">
                    <span>Lens / order type *</span>
                    <select
                      name="order_type"
                      defaultValue={editingOrder?.order_type ?? "single_vision"}
                    >
                      <option value="single_vision">Single Vision</option>
                      <option value="bifocal">Bifocal</option>
                      <option value="progressive">Progressive</option>
                    </select>
                  </label>

                  <label className="field">
                    <span>PD (mm)</span>
                    <input
                      name="pd"
                      defaultValue={fieldValue(
                        editingOrder?.prescription,
                        "pd"
                      )}
                      placeholder="e.g. 63"
                    />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>
                  Prescription{" "}
                  <span className="section-hint">
                    Enter values as written on the prescription
                  </span>
                </h3>

                <div className="rx-table">
                  <div className="rx-head">
                    <span>Eye</span>
                    <span>SPH</span>
                    <span>CYL</span>
                    <span>AXIS</span>
                    <span>ADD</span>
                  </div>

                  <div className="rx-row">
                    <strong>Right (OD)</strong>
                    <input
                      name="right_sphere"
                      placeholder="-2.00"
                      defaultValue={fieldValue(
                        editingOrder?.prescription?.right_eye,
                        "sphere"
                      )}
                    />
                    <input
                      name="right_cylinder"
                      placeholder="-0.50"
                      defaultValue={fieldValue(
                        editingOrder?.prescription?.right_eye,
                        "cylinder"
                      )}
                    />
                    <input
                      name="right_axis"
                      placeholder="180"
  
/>
                    <input
                      name="right_add"
                      placeholder="+2.00"
                      defaultValue={fieldValue(editingOrder?.prescription?.right_eye, "add")}
                    />
                  </div>

                  <div className="rx-row">
                    <strong>Left (OS)</strong>
                    <input
                      name="left_sphere"
                      placeholder="-2.00"
                      defaultValue={fieldValue(editingOrder?.prescription?.left_eye, "sphere")}
                    />
                    <input
                      name="left_cylinder"
                      placeholder="-0.50"
                      defaultValue={fieldValue(editingOrder?.prescription?.left_eye, "cylinder")}
                    />
                    <input
                      name="left_axis"
                      placeholder="180"
                      defaultValue={fieldValue(editingOrder?.prescription?.left_eye, "axis")}
                    />
                    <input
                      name="left_add"
                      placeholder="+2.00"
                      defaultValue={fieldValue(editingOrder?.prescription?.left_eye, "add")}
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Lens details</h3>
                <div className="form-grid two">
                  <label className="field">
                    <span>Lens material</span>
                    <input
                      name="lens_material"
                      placeholder="CR-39, Polycarbonate, High Index"
                      defaultValue={fieldValue(editingOrder?.lens_details, "material")}
                    />
                  </label>
                  <label className="field">
                    <span>Lens coating</span>
                    <input
                      name="lens_coating"
                      placeholder="BlueCut, Anti-Reflective, UV"
                      defaultValue={fieldValue(editingOrder?.lens_details, "coating")}
                    />
                  </label>
                  <label className="field">
                    <span>Lens tint</span>
                    <input
                      name="lens_tint"
                      placeholder="Clear, Photochromic, Tinted"
                      defaultValue={fieldValue(editingOrder?.lens_details, "tint")}
                    />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>Frame details</h3>
                <div className="form-grid two">
                  <label className="field">
                    <span>Frame type</span>
                    <input
                      name="frame_type"
                      placeholder="Full rim, Half rim, Rimless"
                      defaultValue={fieldValue(editingOrder?.frame_details, "frame_type")}
                    />
                  </label>
                  <label className="field">
                    <span>Frame model</span>
                    <input
                      name="frame_model"
                      placeholder="Brand or model"
                      defaultValue={fieldValue(editingOrder?.frame_details, "frame_model")}
                    />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>Laboratory instructions</h3>
                <label className="field">
                  <span>Additional instructions</span>
                  <textarea
                    name="lab_instructions"
                    placeholder="Enter special fitting, edging or laboratory instructions..."
                    defaultValue={editingOrder?.lab_instructions ?? ""}
                  />
                </label>
              </div>

              {error && <div className="notice notice-error">{error}</div>}

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-quiet"
                  onClick={closeForm}
                  disabled={busy}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={busy}
                >
                  {busy ? (
                    <><LoaderCircle size={16} /> Saving...</>
                  ) : (
                    <><CheckCircle2 size={16} /> {editingOrder ? "Save changes" : "Create order"}</>
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {viewingOrder && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setViewingOrder(null);
        }}>
          <section className="order-modal" role="dialog" aria-modal="true">
            <div className="modal-heading">
              <div>
                <span className="eyebrow">ORDER DETAILS</span>
                <h2>{orderCode(viewingOrder.order_number)}</h2>
                <p className="muted">{viewingOrder.customer_name}</p>
              </div>
              <button
                className="icon-button"
                onClick={() => setViewingOrder(null)}
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            <div className="form-section">
              <h3>Customer</h3>
              <p>{viewingOrder.customer_name}</p>
              <p>{viewingOrder.customer_phone || "No phone added"}</p>
              <p>{orderTypeLabels[viewingOrder.order_type]}</p>
              <p>{dateLabel(viewingOrder.created_at)}</p>
              <span className={statusClass(viewingOrder.status)}>
                {statuses.find(s => s.value === viewingOrder.status)?.label}
              </span>
            </div>

            <div className="form-section">
              <h3>Prescription</h3>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Eye</th>
                      <th>SPH</th>
                      <th>CYL</th>
                      <th>AXIS</th>
                      <th>ADD</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(["right_eye", "left_eye"] as const).map((eye) => (
                      <tr key={eye}>
                        <td>{eye === "right_eye" ? "OD" : "OS"}</td>
                        <td>{displayValue(viewingOrder.prescription?.[eye]?.sphere)}</td>
                        <td>{displayValue(viewingOrder.prescription?.[eye]?.cylinder)}</td>
                        <td>{displayValue(viewingOrder.prescription?.[eye]?.axis)}</td>
                        <td>{displayValue(viewingOrder.prescription?.[eye]?.add)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>PD: {displayValue(viewingOrder.prescription?.pd)} mm</p>
            </div>

            <div className="form-section">
              <h3>Lens and frame</h3>
              <p>Material: {displayValue(viewingOrder.lens_details?.material)}</p>
              <p>Coating: {displayValue(viewingOrder.lens_details?.coating)}</p>
              <p>Tint: {displayValue(viewingOrder.lens_details?.tint)}</p>
              <p>Frame: {displayValue(viewingOrder.frame_details?.frame_type)}</p>
              <p>Model: {displayValue(viewingOrder.frame_details?.frame_model)}</p>
              <p>Lab instructions: {displayValue(viewingOrder.lab_instructions)}</p>
            </div>

            <div className="modal-footer">
              <button
                className="btn btn-quiet"
                onClick={() => setViewingOrder(null)}
              >
                Close
              </button>
              <button
                className="btn btn-primary"
                onClick={() => openEdit(viewingOrder)}
              >
                <Pencil size={15} /> Edit order
              </button>
              <button
                className="btn btn-danger"
                disabled={busy}
                onClick={() => handleDelete(viewingOrder)}
              >
                <Trash2 size={15} /> Delete
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
          }
                      
