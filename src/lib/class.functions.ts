import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Deletes a class the caller teaches, together with every file uploaded to it. */
export const deleteClassCompletely = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { classCode: string }) => {
    if (
      typeof input?.classCode !== "string" ||
      input.classCode.length < 1 ||
      input.classCode.length > 40
    )
      throw new Error("Invalid class code.");
    return { classCode: input.classCode };
  })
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
