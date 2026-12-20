import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Deletes a class the caller teaches, together with every file uploaded to it. */
export const deleteClassCompletely = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ classCode: z.string().min(1).max(40) }))
  .handler(async ({ context, data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { removeClassFiles } = await import("@/lib/class-files.server");

    const { data: cls, error: findError } = await supabaseAdmin
      .from("classes")
      .select("id, teacher_id")
      .eq("class_code", data.classCode)
      .maybeSingle();
    if (findError) throw findError;
    if (!cls || cls.teacher_id !== context.userId) throw new Error("Class not found.");

    await removeClassFiles(data.classCode);
    const { error } = await supabaseAdmin.from("classes").delete().eq("id", cls.id);
    if (error) throw error;
    return { ok: true };
  });
