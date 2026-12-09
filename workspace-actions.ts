"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type ActionResult = { ok: true } | { ok: false; error: string };

const ORDER_TYPES = ["single_vision", "bifocal", "progressive"] as const;
const ORDER_STATUSES = ["draft", "submitted", "in_progress", "ready", "dispatched", "completed", "cancelled"] as const;

function value(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function createOrder(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Your session has expired. Please sign in again." };

  const customerName = value(formData, "customer_name");
  const phone = value(formData, "phone");
  const orderType = value(formData, "order_type");
  if (!customerName) return { ok: false, error: "Please enter the customer's name." };
  if (!ORDER_TYPES.includes(orderType as (typeof ORDER_TYPES)[number])) {
    return { ok: false, error: "Please choose a valid order type." };
  }

  let customerId: string | null = null;
  if (phone) {
    const { data: existing } = await supabase
      .from("customers")
      .select("id")
      .eq("owner_id", user.id)
      .eq("phone", phone)
      .maybeSingle();
    customerId = existing?.id ?? null;
  }

  if (!customerId) {
    const { data: customer, error: customerError } = await supabase
      .from("customers")
      .insert({ owner_id: user.id, full_name: customerName, phone: phone || null })
      .select("id")
      .single();
    if (customerError || !customer) {
      return { ok: false, error: customerError?.message ?? "Could not save customer details." };
    }
    customerId = customer.id;
  } else {
    await supabase.from("customers").update({ full_name: customerName }).eq("id", customerId).eq("owner_id", user.id);
  }

  const prescription = {
    right_eye: {
      sphere: value(formData, "right_sphere"),
      cylinder: value(formData, "right_cylinder"),
      axis: value(formData, "right_axis"),
      add: value(formData, "right_add"),
    },
    left_eye: {
      sphere: value(formData, "left_sphere"),
      cylinder: value(formData, "left_cylinder"),
      axis: value(formData, "left_axis"),
      add: value(formData, "left_add"),
    },
    pd: value(formData, "pd"),
  };

  const lensDetails = {
    material: value(formData, "lens_material"),
    coating: value(formData, "lens_coating"),
    tint: value(formData, "lens_tint"),
  };

  const frameDetails = {
    frame_type: value(formData, "frame_type"),
    frame_model: value(formData, "frame_model"),
  };

  const { error } = await supabase.from("optical_orders").insert({
    owner_id: user.id,
    customer_id: customerId,
    order_type: orderType,
    status: "draft",
    prescription,
    lens_details: lensDetails,
    frame_details: frameDetails,
    lab_instructions: value(formData, "lab_instructions") || null,
  });

  if (error) return { ok: false, error: error.message };
  revalidatePath("/workspace");
  return { ok: true };
}

export async function updateOrderStatus(orderId: string, status: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Please sign in again." };
  if (!ORDER_STATUSES.includes(status as (typeof ORDER_STATUSES)[number])) {
    return { ok: false, error: "Invalid order status." };
  }

  const { error } = await supabase
    .from("optical_orders")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", orderId)
    .eq("owner_id", user.id);

  if (error) return { ok: false, error: error.message };
  revalidatePath("/workspace");
  return { ok: true };
}
