
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createOrder(formData: FormData) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Please sign in.");

  const customer_id = String(formData.get("customer_id") || "");
  if (!customer_id) throw new Error("Select a customer.");

  const { data: customer } = await supabase
    .from("customers")
    .select("id")
    .eq("id", customer_id)
    .eq("owner_id", user.id)
    .single();

  if (!customer) throw new Error("Invalid customer.");

  const order_number = `OF-${Date.now()}`;

  const fields = [
    "right_sph", "right_cyl", "right_axis", "right_add",
    "left_sph", "left_cyl", "left_axis", "left_add",
    "pd", "lens_type", "lens_coating",
    "frame_details", "lab_name", "notes"
  ];

  const record: Record<string, string> = {};

  for (const field of fields) {
    record[field] = String(formData.get(field) || "").trim();
  }

  const { data, error } = await supabase
    .from("optical_orders")
    .insert({
      ...record,
      owner_id: user.id,
      customer_id,
      order_number,
      status: "Pending"
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/workspace/orders");
  redirect(`/workspace/orders`);
}

export async function updateOrderStatus(formData: FormData) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Please sign in.");

  const id = String(formData.get("order_id") || "");
  const status = String(formData.get("status") || "");

  const allowed = ["Pending", "In Progress", "Ready", "Delivered"];

  if (!allowed.includes(status)) {
    throw new Error("Invalid order status.");
  }

  const { error } = await supabase
    .from("optical_orders")
    .update({ status })
    .eq("id", id)
    .eq("owner_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/workspace/orders");
           }
