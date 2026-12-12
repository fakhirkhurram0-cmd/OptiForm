
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { OrderWorkspace, type WorkspaceOrder } from "./order-workspace";

export default async function WorkspacePage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const [
    { data: orderRows, error: ordersError },
    { data: customers },
  ] = await Promise.all([
    supabase
      .from("optical_orders")
      .select(
        "id, order_number, order_type, status, created_at, customer_id, prescription, lens_details, frame_details, lab_instructions"
      )
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false })
      .limit(100),

    supabase
      .from("customers")
      .select("id, full_name, phone")
      .eq("owner_id", user.id),
  ]);

  const customerMap = new Map(
    (customers ?? []).map((customer) => [customer.id, customer])
  );

  const orders: WorkspaceOrder[] = (orderRows ?? []).map((order) => {
    const customer = order.customer_id
      ? customerMap.get(order.customer_id)
      : undefined;

    return {
      id: order.id,
      order_number: Number(order.order_number),
      order_type: order.order_type as WorkspaceOrder["order_type"],
      status: order.status as WorkspaceOrder["status"],
      created_at: order.created_at,
      customer_name: customer?.full_name ?? "",
      customer_phone: customer?.phone ?? "",
      prescription: (order.prescription ?? {}) as Record<string, any>,
      lens_details: (order.lens_details ?? {}) as Record<string, any>,
      frame_details: (order.frame_details ?? {}) as Record<string, any>,
      lab_instructions: order.lab_instructions,
    };
  });

  const userName = String(
    user.user_metadata?.full_name ||
      user.email?.split("@")[0] ||
      "there"
  );

  return (
    <OrderWorkspace
      initialOrders={ordersError ? [] : orders}
      userName={userName}
    />
  );
}
