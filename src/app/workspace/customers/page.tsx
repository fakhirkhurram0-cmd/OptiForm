
import { createClient } from "@/lib/supabase/server";
import { addCustomer, deleteCustomer } from "./actions";

export default async function CustomersPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return <main style={{ padding: 40 }}>Please sign in to continue.</main>;
  }

  const { data: customers, error } = await supabase
    .from("customers")
    .select("id, full_name, phone, created_at")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <main style={{
      maxWidth: 1100,
      margin: "40px auto",
      padding: 24,
      color: "#172554"
    }}>
      <h1 style={{ fontSize: 32, fontWeight: 800 }}>
        Customer Management
      </h1>

      <p style={{ color: "#64748b", marginBottom: 30 }}>
        Manage your optical shop customers and their records.
      </p>

      <section style={{
        background: "#f1f5f9",
        padding: 24,
        borderRadius: 16,
        marginBottom: 30
      }}>
        <h2 style={{ fontSize: 21, fontWeight: 700 }}>
          Add New Customer
        </h2>

        <form action={addCustomer} style={{
          display: "grid",
          gap: 14,
          marginTop: 20
        }}>
          <input
            name="full_name"
            placeholder="Customer full name"
            required
            style={inputStyle}
          />

          <input
            name="phone"
            placeholder="Phone number"
            required
            style={inputStyle}
          />

          <button type="submit" style={buttonStyle}>
            + Add Customer
          </button>
        </form>
      </section>

      <h2 style={{ fontSize: 23, fontWeight: 700 }}>
        Registered Customers ({customers?.length || 0})
      </h2>

      {error && <p>{error.message}</p>}

      <div style={{ marginTop: 20 }}>
        {customers?.map((customer) => (
          <div key={customer.id} style={{
            padding: 18,
            border: "1px solid #e2e8f0",
            borderRadius: 12,
            marginBottom: 12,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12
          }}>
            <div>
              <strong>{customer.full_name}</strong>
              <p style={{ color: "#64748b", margin: "6px 0" }}>
                {customer.phone}
              </p>
            </div>

            <form action={deleteCustomer}>
              <input
                type="hidden"
                name="customer_id"
                value={customer.id}
              />
              <button type="submit" style={{
                ...buttonStyle,
                background: "#dc2626"
              }}>
                Delete
              </button>
            </form>
          </div>
        ))}

        {customers?.length === 0 && (
          <p>No customers registered yet.</p>
        )}
      </div>
    </main>
  );
}

const inputStyle = {
  padding: 14,
  borderRadius: 9,
  border: "1px solid #cbd5e1",
  background: "white",
  color: "#172554",
  width: "100%"
};

const buttonStyle = {
  padding: "13px 20px",
  borderRadius: 9,
  background: "#1d4ed8",
  color: "white",
  border: "none",
  cursor: "pointer",
  fontWeight: 700
};
