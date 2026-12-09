import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";

export default async function PrintLabSlip({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  const { data: order, error } = await supabase
    .from("optical_orders")
    .select("*, customers(full_name, phone, address)")
    .eq("id", id)
    .eq("owner_id", user.id)
    .single();

  if (error || !order) {
    notFound();
  }

  const fieldStyle = {
    borderBottom: "1px solid #cbd5e1",
    padding: "12px 5px",
    minWidth: 0,
  } as const;

  const headingStyle = {
    color: "#1d4ed8",
    fontSize: 15,
    fontWeight: 700,
    letterSpacing: 0.6,
    marginTop: 28,
    marginBottom: 12,
  } as const;

  const detailFields = [
    { label: "PD (mm)", value: order.pd },
    { label: "Lens Type", value: order.lens_type },
    { label: "Lens Coating", value: order.lens_coating },
    { label: "Frame Details", value: order.frame_details },
    { label: "Laboratory", value: order.lab_name },
    { label: "Order Status", value: order.status },
  ];

  return (
    <main
      style={{
        boxSizing: "border-box",
        width: "100%",
        maxWidth: 850,
        margin: "30px auto",
        padding: 35,
        background: "#ffffff",
        color: "#172554",
        fontFamily: "Arial, Helvetica, sans-serif",
        border: "1px solid #e2e8f0",
        lineHeight: 1.45,
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 20,
        }}
      >
        <div>
          <h1 style={{ fontSize: 34, letterSpacing: 3, margin: 0 }}>
            OPTIFORM
          </h1>
          <p style={{ color: "#64748b", marginTop: 7 }}>
            OPTICAL LABORATORY ORDER
          </p>
        </div>

        <div style={{ textAlign: "right" }}>
          <small>ORDER NUMBER</small>
          <h3 style={{ margin: "5px 0" }}>{order.order_number || "—"}</h3>
          <p style={{ margin: 0 }}>{order.order_date || "—"}</p>
        </div>
      </header>

      <hr
        style={{
          border: 0,
          borderTop: "2px solid #1d4ed8",
          marginTop: 18,
        }}
      />

      <h2 style={headingStyle}>CUSTOMER INFORMATION</h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: 15,
        }}
      >
        <div style={fieldStyle}>
          <small>Customer Name</small>
          <br />
          <strong>{order.customers?.full_name || "—"}</strong>
        </div>

        <div style={fieldStyle}>
          <small>Phone Number</small>
          <br />
          <strong>{order.customers?.phone || "—"}</strong>
        </div>

        <div style={{ ...fieldStyle, gridColumn: "1 / -1" }}>
          <small>Address</small>
          <br />
          <strong>{order.customers?.address || "—"}</strong>
        </div>
      </div>

      <h2 style={headingStyle}>PRESCRIPTION DETAILS</h2>

      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          textAlign: "center",
          fontSize: 13,
        }}
      >
        <thead>
          <tr style={{ background: "#172554", color: "#ffffff" }}>
            {["EYE", "SPH", "CYL", "AXIS", "ADD"].map((item) => (
              <th key={item} style={{ padding: 13 }}>
                {item}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          <tr>
            <td style={fieldStyle}>RIGHT (OD)</td>
            <td style={fieldStyle}>{order.right_sph || "—"}</td>
            <td style={fieldStyle}>{order.right_cyl || "—"}</td>
            <td style={fieldStyle}>{order.right_axis || "—"}</td>
            <td style={fieldStyle}>{order.right_add || "—"}</td>
          </tr>

          <tr>
            <td style={fieldStyle}>LEFT (OS)</td>
            <td style={fieldStyle}>{order.left_sph || "—"}</td>
            <td style={fieldStyle}>{order.left_cyl || "—"}</td>
            <td style={fieldStyle}>{order.left_axis || "—"}</td>
            <td style={fieldStyle}>{order.left_add || "—"}</td>
          </tr>
        </tbody>
      </table>

      <h2 style={headingStyle}>LENS &amp; FRAME DETAILS</h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: 15,
        }}
      >
        {detailFields.map(({ label, value }) => (
          <div key={label} style={fieldStyle}>
            <small>{label}</small>
            <br />
            <strong>{value || "—"}</strong>
          </div>
        ))}
      </div>

      <h2 style={headingStyle}>ADDITIONAL INSTRUCTIONS</h2>

      <div
        style={{
          border: "1px solid #cbd5e1",
          padding: 18,
          minHeight: 65,
          whiteSpace: "pre-wrap",
          overflowWrap: "anywhere",
        }}
      >
        {order.notes || "No additional instructions."}
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: 85,
          gap: 30,
        }}
      >
        <div
          style={{
            width: "40%",
            borderTop: "1px solid #172554",
            paddingTop: 10,
          }}
        >
          Customer Signature
        </div>

        <div
          style={{
            width: "40%",
            borderTop: "1px solid #172554",
            paddingTop: 10,
          }}
        >
          Authorized Signature
        </div>
      </div>

      <footer
        style={{
          textAlign: "center",
          marginTop: 50,
          fontSize: 11,
          color: "#64748b",
        }}
      >
        OPTIFORM — SMART OPTICAL BUSINESS MANAGEMENT
      </footer>

      <p
        style={{
          textAlign: "center",
          marginTop: 25,
          color: "#64748b",
          fontSize: 12,
        }}
      >
        To save as PDF, open your browser menu and select Print.
      </p>
    </main>
  );
}
