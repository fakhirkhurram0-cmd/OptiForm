
import { createClient } from "@/lib/supabase/server";
import { createOrder, updateOrderStatus } from "./actions";

export default async function OrdersPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return <main>Please sign in first.</main>;

  const [{ data: customers }, { data: orders }] = await Promise.all([
    supabase.from("customers")
      .select("id, full_name, phone")
      .eq("owner_id", user.id)
      .order("full_name"),

    supabase.from("optical_orders")
      .select("*, customers(full_name, phone)")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false })
  ]);

  const input = {
    padding: 12,
    border: "1px solid #dbe3ef",
    borderRadius: 9,
    width: "100%",
    background: "#fff",
    color: "#172554"
  };

  const heading = {
    fontWeight: 700 as const,
    fontSize: 17,
    marginBottom: 12
  };

  const section = {
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    padding: 20,
    borderRadius: 14,
    marginTop: 20
  };

  return (
    <main style={{
      maxWidth: 1200,
      margin: "35px auto",
      padding: 20,
      color: "#172554"
    }}>
      <h1 style={{ fontSize: 32, fontWeight: 800 }}>
        Prescription & Orders
      </h1>

      <p style={{ color: "#64748b" }}>
        Create prescriptions and manage optical orders.
      </p>

      <form action={createOrder}>

        <div style={section}>
          <h2 style={heading}>01. Customer Information</h2>

          <select name="customer_id" required style={input}
            defaultValue="">
            <option value="" disabled>Select customer</option>
            {customers?.map(c => (
              <option key={c.id} value={c.id}>
                {c.full_name} — {c.phone}
              </option>
            ))}
          </select>

          {(!customers || customers.length === 0) && (
            <p style={{ color: "#dc2626", marginTop: 10 }}>
              Add a customer before creating an order.
            </p>
          )}
        </div>

        <div style={section}>
          <h2 style={heading}>02. Right Eye (OD)</h2>

          <div style={grid}>
            <Field name="right_sph" label="SPH" />
            <Field name="right_cyl" label="CYL" />
            <Field name="right_axis" label="AXIS" />
            <Field name="right_add" label="ADD" />
          </div>
        </div>

        <div style={section}>
          <h2 style={heading}>03. Left Eye (OS)</h2>

          <div style={grid}>
            <Field name="left_sph" label="SPH" />
            <Field name="left_cyl" label="CYL" />
            <Field name="left_axis" label="AXIS" />
            <Field name="left_add" label="ADD" />
          </div>
        </div>

        <div style={section}>
          <h2 style={heading}>04. Lens & Frame Details</h2>

          <div style={grid}>
            <Field name="pd" label="PD (mm)" />
            <Field name="lens_type" label="Lens Type" />
            <Field name="lens_coating" label="Lens Coating" />
            <Field name="frame_details" label="Frame Details" />
            <Field name="lab_name" label="Laboratory Name" />
          </div>

          <textarea
            name="notes"
            placeholder="Additional instructions..."
            rows={4}
            style={{ ...input, marginTop: 16 }}
          />
        </div>

        <button type="submit" disabled={!customers?.length}
          style={{
            background: "#1d4ed8",
            color: "white",
            border: 0,
            padding: "15px 28px",
            borderRadius: 10,
            fontWeight: 700,
            marginTop: 22,
            cursor: "pointer"
          }}>
          + Create Optical Order
        </button>
      </form>

      <section style={{ marginTop: 45 }}>
        <h2 style={{ fontSize: 25, fontWeight: 800 }}>
          All Optical Orders ({orders?.length || 0})
        </h2>

        <div style={{ display: "grid", gap: 14, marginTop: 20 }}>
          {orders?.map(order => (
            <article key={order.id} style={{
              border: "1px solid #e2e8f0",
              padding: 20,
              borderRadius: 14
            }}>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 12
              }}>
                <div>
                  <strong>{order.order_number}</strong>
                  <p>{order.customers?.full_name || "Customer"}</p>
                  <small style={{ color: "#64748b" }}>
                    {order.customers?.phone}
                  </small>
                </div>

                <form action={updateOrderStatus}>
                  <input type="hidden" name="order_id" value={order.id} />
                  <select name="status" defaultValue={order.status}
                    style={input}>
                    {["Pending", "In Progress", "Ready", "Delivered"].map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <button type="submit" style={{
                    marginTop: 8,
                    padding: 9,
                    border: 0,
                    borderRadius: 7,
                    background: "#1d4ed8",
                    color: "white"
                  }}>
                    Update Status
                  </button>
                </form>
              </div>

              <div style={{
                marginTop: 18,
                padding: 12,
                background: "#f1f5f9",
                borderRadius: 9
              }}>
                <strong>Right Eye:</strong> {order.right_sph || "—"} / {order.right_cyl || "—"} / {order.right_axis || "—"} / {order.right_add || "—"}
                <br />
                <strong>Left Eye:</strong> {order.left_sph || "—"} / {order.left_cyl || "—"} / {order.left_axis || "—"} / {order.left_add || "—"}
                <br />
                <strong>PD:</strong> {order.pd || "—"}
              </div>

              <p style={{ marginTop: 12 }}>
                <strong>Lens:</strong> {order.lens_type || "—"} |
                <strong> Coating:</strong> {order.lens_coating || "—"}
              </p>

              <p>
                <strong>Frame:</strong> {order.frame_details || "—"}
              </p>
            </article>
          ))}

          {!orders?.length && <p>No orders created yet.</p>}
        </div>
      </section>
    </main>
  );
}

function Field({ name, label }: { name: string; label: string }) {
  return (
    <label style={{ display: "grid", gap: 7 }}>
      <span style={{ fontWeight: 600 }}>{label}</span>
      <input name={name} placeholder={label} style={{
        padding: 12,
        border: "1px solid #dbe3ef",
        borderRadius: 9,
        width: "100%",
        boxSizing: "border-box",
        color: "#172554"
      }} />
    </label>
  );
}

const grid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
  gap: 14
};
          
