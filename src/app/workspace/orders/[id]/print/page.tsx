
import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";

export default async function PrintLabSlip({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/");

  const { data: order } = await supabase
    .from("optical_orders")
    .select("*, customers(full_name, phone, address)")
    .eq("id", id)
    .eq("owner_id", user.id)
    .single();

  if (!order) notFound();

  const row = (label: string, value: string | null) => (
    <div className="field">
      <span>{label}</span>
      <strong>{value || "—"}</strong>
      <a
  href={`/workspace/orders/${order.id}/print`}
  target="_blank"
  style={{
    display: "inline-block",
    marginTop: 8,
    color: "#1d4ed8",
    fontWeight: 700
  }}
>
  Print Lab Slip →
</a>
    </div>
  );

  return (
    <main className="sheet">
      <div className="top">
        <div>
          <h1>OPTIFORM</h1>
          <p>OPTICAL LABORATORY ORDER</p>
        </div>
        <div className="number">
          <span>ORDER NUMBER</span>
          <strong>{order.order_number}</strong>
          <p>{order.order_date}</p>
        </div>
      </div>

      <hr />

      <h2>CUSTOMER INFORMATION</h2>
      <div className="customer">
        {row("Customer Name", order.customers?.full_name)}
        {row("Phone Number", order.customers?.phone)}
        {row("Address", order.customers?.address)}
      </div>

      <h2>PRESCRIPTION DETAILS</h2>

      <table>
        <thead>
          <tr>
            <th>EYE</th>
            <th>SPH</th>
            <th>CYL</th>
            <th>AXIS</th>
            <th>ADD</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>RIGHT (OD)</td>
            <td>{order.right_sph || "—"}</td>
            <td>{order.right_cyl || "—"}</td>
            <td>{order.right_axis || "—"}</td>
            <td>{order.right_add || "—"}</td>
          </tr>
          <tr>
            <td>LEFT (OS)</td>
            <td>{order.left_sph || "—"}</td>
            <td>{order.left_cyl || "—"}</td>
            <td>{order.left_axis || "—"}</td>
            <td>{order.left_add || "—"}</td>
          </tr>
        </tbody>
      </table>

      <div className="details">
        {row("PD (mm)", order.pd)}
        {row("Lens Type", order.lens_type)}
        {row("Lens Coating", order.lens_coating)}
        {row("Frame Details", order.frame_details)}
        {row("Laboratory", order.lab_name)}
        {row("Order Status", order.status)}
      </div>

      <h2>ADDITIONAL INSTRUCTIONS</h2>
      <div className="notes">{order.notes || "No additional instructions."}</div>

      <div className="signatures">
        <div>Customer Signature</div>
        <div>Authorized Signature</div>
      </div>

      <footer>OPTIFORM — SMART OPTICAL BUSINESS MANAGEMENT</footer>

      <div className="print">
  Open browser menu → Print → Save as PDF
</div>
        Use your browser's Print option to save as PDF
      </button>

      <style>{`
        * { box-sizing: border-box; }
        body { background: #eef2f7; margin: 0; }
        .sheet {
          background: white;
          color: #172554;
          max-width: 850px;
          margin: 35px auto;
          padding: 45px;
          font-family: Arial, sans-serif;
          box-shadow: 0 4px 25px #0001;
        }
        .top { display:flex; justify-content:space-between; gap:20px; }
        h1 { font-size:34px; margin:0; letter-spacing:3px; }
        .top p { color:#64748b; font-size:12px; }
        .number { text-align:right; }
        .number span { font-size:11px; color:#64748b; display:block; }
        .number strong { font-size:17px; }
        hr { border:0; border-top:2px solid #1d4ed8; margin:25px 0; }
        h2 { font-size:15px; margin:28px 0 15px; color:#1d4ed8; }
        .customer, .details {
          display:grid;
          grid-template-columns:repeat(2,1fr);
          gap:15px;
        }
        .field { border-bottom:1px solid #dbe3ef; padding:10px 0; }
        .field span { display:block; font-size:11px; color:#64748b; margin-bottom:5px; }
        .field strong { font-size:14px; }
        table { width:100%; border-collapse:collapse; text-align:center; }
        th { background:#172554; color:white; padding:13px 7px; font-size:12px; }
        td { border:1px solid #dbe3ef; padding:15px 7px; font-size:14px; }
        .notes { min-height:65px; border:1px solid #dbe3ef; padding:15px; font-size:13px; }
        .signatures { display:flex; justify-content:space-between; margin-top:75px; }
        .signatures div { width:40%; border-top:1px solid #172554; padding-top:10px; font-size:12px; }
        footer { text-align:center; margin-top:45px; color:#64748b; font-size:10px; letter-spacing:1px; }
        .print { margin-top:25px; padding:12px; background:#172554; color:white; border:0; border-radius:8px; }
        @media print {
          body { background:white; }
          .sheet { margin:0; padding:20px; max-width:none; box-shadow:none; }
          .print { display:none; }
          @page { size:A4; margin:12mm; }
        }
      `}</style>
    </main>
  );
}
