
"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type ActionResult = { ok: true } | { ok: false; error: string };

const ORDER_TYPES = ["single_vision", "bifocal", "progressive"] as const;

const ORDER_STATUSES = [
  "draft",
  "submitted",
  "in_progress",
  "ready",
  "dispatched",
  "completed",
  "cancelled",
] as const;

function value(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

async function getUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return { supabase, user };
}

export async function createOrder(
  formData: FormData
): Promise<ActionResult> {
  const { supabase, user } = await getUser();

  if (!user) {
    return { ok: false, error: "Please sign in again." };
  }

  const customerName = value(formData, "customer_name");
  const phone = value(formData, "phone");
  const orderType = value(formData, "order_type");

  if (!customerName) {
    return { ok: false, error: "Customer name is required." };
  }

  if (!ORDER_TYPES.includes(orderType as typeof ORDER_TYPES[number])) {
    return { ok: false, error: "Invalid order type." };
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
    const { data: customer, error } = await supabase
      .from("customers")
      .insert({
        owner_id: user.id,
        full_name: customerName,
        phone: phone || null,
      })
      .select("id")
      .single();

    if (error || !customer) {
      return {
        ok: false,
        error: error?.message ?? "Could not save customer.",
      };
    }

    customerId = customer.id;
  } else {
    const { error } = await supabase
      .from("customers")
      .update({ full_name: customerName })
      .eq("id", customerId)
      .eq("owner_id", user.id);

    if (error) {
      return { ok: false, error: error.message };
    }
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

  const { error } = await supabase
    .from("optical_orders")
    .insert({
      owner_id: user.id,
      customer_id: customerId,
      order_type: orderType,
      status: "draft",
      prescription,
      lens_details: lensDetails,
      frame_details: frameDetails,
      lab_instructions: value(formData, "lab_instructions") || null,
    });

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/workspace");
  return { ok: true };
}

export async function updateOrderStatus(
  orderId: string,
  status: string
): Promise<ActionResult> {
  const { supabase, user } = await getUser();

  if (!user) {
    return { ok: false, error: "Please sign in again." };
  }

  if (!ORDER_STATUSES.includes(status as typeof ORDER_STATUSES[number])) {
    return { ok: false, error: "Invalid order status." };
  }

  const { data, error } = await supabase
    .from("optical_orders")
    .update({
      status,
      updated_at: new Date().toISOString(),
    })
    .eq("id", orderId)
    .eq("owner_id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    return { ok: false, error: error.message };
  }

  if (!data) {
    return {
      ok: false,
      error: "Order not found or access denied.",
    };
  }

  revalidatePath("/workspace");
  return { ok: true };
}

export async function updateOrder(
  formData: FormData
): Promise<ActionResult> {
  const { supabase, user } = await getUser();

  if (!user) {
    return { ok: false, error: "Please sign in again." };
  }

  const orderId = value(formData, "order_id");
  const customerName = value(formData, "customer_name");
  const phone = value(formData, "phone");
  const orderType = value(formData, "order_type");

  if (!orderId) {
    return { ok: false, error: "Order ID is missing." };
  }

  if (!customerName) {
    return { ok: false, error: "Customer name is required." };
  }

  if (!ORDER_TYPES.includes(orderType as typeof ORDER_TYPES[number])) {
    return { ok: false, error: "Invalid order type." };
  }

  const { data: order, error: orderError } = await supabase
    .from("optical_orders")
    .select("id, customer_id")
    .eq("id", orderId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (orderError) {
    return { ok: false, error: orderError.message };
  }

  if (!order) {
    return {
      ok: false,
      error: "Order not found or access denied.",
    };
  }

  let customerId = order.customer_id;

  if (customerId) {
    const { data: customer, error } = await supabase
      .from("customers")
      .update({
        full_name: customerName,
        phone: phone || null,
      })
      .eq("id", customerId)
      .eq("owner_id", user.id)
      .select("id")
      .maybeSingle();

    if (error) {
      return { ok: false, error: error.message };
    }

    if (!customer) {
      return { ok: false, error: "Customer not found." };
    }
  } else {
    const { data: customer, error } = await supabase
      .from("customers")
      .insert({
        owner_id: user.id,
        full_name: customerName,
        phone: phone || null,
      })
      .select("id")
      .single();

    if (error || !customer) {
      return {
        ok: false,
        error: error?.message ?? "Could not save customer.",
      };
    }

    customerId = customer.id;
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

  const { data, error } = await supabase
    .from("optical_orders")
    .update({
      customer_id: customerId,
      order_type: orderType,
      prescription,
      lens_details: lensDetails,
      frame_details: frameDetails,
      lab_instructions: value(formData, "lab_instructions") || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", orderId)
    .eq("owner_id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    return { ok: false, error: error.message };
  }

  if (!data) {
    return { ok: false, error: "Order could not be updated." };
  }

  revalidatePath("/workspace");
  return { ok: true };
}

export async function deleteOrder(
  orderId: string
): Promise<ActionResult> {
  const { supabase, user } = await getUser();

  if (!user) {
    return { ok: false, error: "Please sign in again." };
  }

  if (!orderId) {
    return { ok: false, error: "Order ID is missing." };
  }

  const { data, error } = await supabase
    .from("optical_orders")
    .delete()
    .eq("id", orderId)
    .eq("owner_id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    return { ok: false, error: error.message };
  }

  if (!data) {
    return {
      ok: false,
      error: "Order not found or access denied.",
    };
  }

  revalidatePath("/workspace");
  return { ok: true };
}
