
import { createClient } from "@/lib/supabase/server";
import { saveTemplate, deleteTemplate } from "./actions";

const input = {
  width: "100%",
  padding: 13,
  border: "1px solid #dbe3ef",
  borderRadius: 9,
  background: "white",
  color: "#172554",
  boxSizing: "border-box" as const
};

const label = {
  display: "grid",
  gap: 7,
  marginBottom: 15,
  fontWeight: 600 as const
};

export default async function LabTemplatesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return <main>Please sign in.</main>;

  const { data: templates, error } = await supabase
    .from("lab_templates")
    .select("*")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <main style={{
      maxWidth: 1100,
      margin: "35px auto",
      padding: 22,
      color: "#172554"
    }}>
      <h1 style={{ fontSize: 32, fontWeight: 800 }}>
        Lab Template Designer
      </h1>

      <p style={{ color: "#64748b" }}>
        Create personalized laboratory slip templates for your optical shop.
      </p>

      <form action={saveTemplate} style={{
        background: "#f8fafc",
        padding: 24,
        borderRadius: 16,
        border: "1px solid #e2e8f0",
        marginTop: 28
      }}>
        <h2 style={{ fontSize: 21, fontWeight: 700, marginBottom: 22 }}>
          Create New Template
        </h2>

        <label style={label}>
          Template Name *
          <input name="template_name" required
            placeholder="e.g. Main Laboratory Slip" style={input} />
        </label>

        <label style={label}>
          Optical Shop Name
          <input name="shop_name" placeholder="Your shop name" style={input} />
        </label>

        <label style={label}>
          Phone Number
          <input name="phone" placeholder="Shop contact number" style={input} />
        </label>

        <label style={label}>
          Shop Address
          <input name="address" placeholder="Shop address" style={input} />
        </label>

        <label style={label}>
          Paper Size
          <select name="paper_size" style={input} defaultValue="A4">
            <option value="A4">A4 — Standard</option>
            <option value="A5">A5 — Compact</option>
          </select>
        </label>

        <label style={label}>
          Header Text
          <input name="header_text"
            placeholder="e.g. Professional Optical Laboratory"
            style={input} />
        </label>

        <label style={label}>
          Laboratory Instructions
          <textarea name="instructions" rows={4}
            placeholder="Enter standard laboratory instructions..."
            style={input} />
        </label>

        <label style={label}>
          Footer Text
          <input name="footer_text"
            placeholder="e.g. Thank you for your business"
            style={input} />
        </label>

        <button type="submit" style={{
          background: "#1d4ed8",
          color: "white",
          padding: "14px 24px",
          border: 0,
          borderRadius: 9,
          fontWeight: 700,
          cursor: "pointer"
        }}>
          + Save Template
        </button>
      </form>

      <section style={{ marginTop: 40 }}>
        <h2 style={{ fontSize: 24, fontWeight: 800 }}>
          Saved Templates ({templates?.length || 0})
        </h2>

        {error && <p>{error.message}</p>}

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))",
          gap: 16,
          marginTop: 20
        }}>
          {templates?.map(template => {
            const data = template.template_data || {};

            return (
              <article key={template.id} style={{
                border: "1px solid #dbe3ef",
                borderRadius: 14,
                padding: 20,
                background: "white"
              }}>
                <h3 style={{ fontSize: 18, fontWeight: 700 }}>
                  {template.template_name}
                </h3>

                <p style={{ color: "#64748b", marginTop: 8 }}>
                  {data.shop_name || "Unnamed Shop"}
                </p>

                <p style={{ fontSize: 13, marginTop: 8 }}>
                  Paper: {data.paper_size || "A4"}
                </p>

                <p style={{ fontSize: 13 }}>
                  {data.phone || "No phone added"}
                </p>

                <form action={deleteTemplate} style={{ marginTop: 18 }}>
                  <input type="hidden" name="template_id"
                    value={template.id} />
                  <button type="submit" style={{
                    background: "#fee2e2",
                    color: "#b91c1c",
                    padding: "10px 15px",
                    border: 0,
                    borderRadius: 8,
                    cursor: "pointer"
                  }}>
                    Delete Template
                  </button>
                </form>
              </article>
            );
          })}
        </div>

        {templates?.length === 0 && (
          <p style={{ color: "#64748b", marginTop: 15 }}>
            No templates created yet.
          </p>
        )}
      </section>
    </main>
  );
}
