
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { changeAccountAccess } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  const adminEmail = process.env.OPTIFORM_ADMIN_EMAIL;

  if (!user || !adminEmail ||
      user.email?.toLowerCase() !== adminEmail.toLowerCase()) {
    return (
      <main style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: "#0f172a",
        color: "white",
        fontFamily: "Arial"
      }}>
        <div style={{ textAlign: "center", padding: 25 }}>
          <h1>OptiForm Admin</h1>
          <p>Access denied. Administrator authentication required.</p>
          <a href="/" style={{ color: "#93c5fd" }}>Return to login</a>
        </div>
      </main>
    );
  }

  const admin = createAdminClient();

  const [{ data: result }, customers, orders] = await Promise.all([
    admin.auth.admin.listUsers({ page: 1, perPage: 100 }),
    admin.from("customers").select("*", { count: "exact", head: true }),
    admin.from("optical_orders").select("*", { count: "exact", head: true })
  ]);

  const users = result?.users || [];

  const card = {
    background: "#1e293b",
    border: "1px solid #334155",
    borderRadius: 14,
    padding: 22
  };

  return (
    <main style={{
      minHeight: "100vh",
      background: "#0f172a",
      color: "#f8fafc",
      padding: 25,
      fontFamily: "Arial, sans-serif"
    }}>
      <header style={{
        display: "flex",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 15,
        alignItems: "center"
      }}>
        <div>
          <h1 style={{ fontSize: 30, fontWeight: 800 }}>
            OPTIFORM <span style={{ color: "#60a5fa" }}>ADMIN</span>
          </h1>
          <p style={{ color: "#94a3b8" }}>
            Platform Control Center
          </p>
        </div>
        <div style={{ color: "#93c5fd" }}>
          {user.email}
        </div>
      </header>

      <section style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))",
        gap: 16,
        marginTop: 35
      }}>
        <div style={card}>
          <p style={{ color: "#94a3b8" }}>Registered Accounts</p>
          <h2 style={{ fontSize: 34 }}>{users.length}</h2>
          <small>First 100 accounts loaded</small>
        </div>

        <div style={card}>
          <p style={{ color: "#94a3b8" }}>Total Customers</p>
          <h2 style={{ fontSize: 34 }}>{customers.count || 0}</h2>
        </div>

        <div style={card}>
          <p style={{ color: "#94a3b8" }}>Optical Orders</p>
          <h2 style={{ fontSize: 34 }}>{orders.count || 0}</h2>
        </div>
      </section>

      <section style={{ marginTop: 40 }}>
        <h2 style={{ fontSize: 23, marginBottom: 18 }}>
          Registered User Accounts
        </h2>

        <div style={{ display: "grid", gap: 13 }}>
          {users.map((account) => {
            const suspended = Boolean(account.banned_until);

            return (
              <article key={account.id} style={{
                ...card,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 15
              }}>
                <div>
                  <strong>{account.email || "No email"}</strong>
                  <p style={{ color: "#94a3b8", fontSize: 13 }}>
                    ID: {account.id}
                  </p>
                  <p style={{ fontSize: 13 }}>
                    Status: {suspended ? "Suspended" : "Active"}
                  </p>
                  <p style={{ color: "#94a3b8", fontSize: 12 }}>
                    Joined: {new Date(account.created_at).toLocaleDateString()}
                  </p>
                </div>

                {account.id !== user.id && (
                  <form action={changeAccountAccess}>
                    <input type="hidden" name="user_id"
                      value={account.id} />
                    <input type="hidden" name="action"
                      value={suspended ? "activate" : "suspend"} />

                    <button type="submit" style={{
                      padding: "11px 17px",
                      border: 0,
                      borderRadius: 8,
                      background: suspended ? "#16a34a" : "#dc2626",
                      color: "white",
                      fontWeight: 700,
                      cursor: "pointer"
                    }}>
                      {suspended ? "Activate Account" : "Suspend Account"}
                    </button>
                  </form>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
