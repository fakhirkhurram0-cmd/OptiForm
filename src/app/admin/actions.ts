
"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

async function verifyAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const adminEmail = process.env.OPTIFORM_ADMIN_EMAIL;

  if (!user || !adminEmail ||
      user.email?.toLowerCase() !== adminEmail.toLowerCase()) {
    throw new Error("Unauthorized admin access.");
  }

  return user;
}

export async function changeAccountAccess(formData: FormData) {
  await verifyAdmin();

  const userId = String(formData.get("user_id") || "");
  const action = String(formData.get("action") || "");

  if (!userId || !["suspend", "activate"].includes(action)) {
    throw new Error("Invalid account action.");
  }

  const admin = createAdminClient();

  const { error } = await admin.auth.admin.updateUserById(userId, {
    ban_duration: action === "suspend" ? "876000h" : "none"
  });

  if (error) throw new Error(error.message);

  revalidatePath("/admin");
}
