import { supabaseAdmin } from "@/integrations/supabase/client.server";

const BUCKET = "classroom-files";

/** Remove every file under a folder, walking sub-folders. */
async function removeFolder(prefix: string): Promise<void> {
  const files: string[] = [];
  const walk = async (dir: string, depth: number) => {
    if (depth > 6) return;
    let offset = 0;
    for (;;) {
      const { data, error } = await supabaseAdmin.storage
        .from(BUCKET)
        .list(dir, { limit: 100, offset });
      if (error || !data || data.length === 0) return;
      for (const item of data) {
        const path = `${dir}/${item.name}`;
        if (item.id) files.push(path);
        else await walk(path, depth + 1);
      }
      if (data.length < 100) return;
      offset += 100;
    }
  };
  await walk(prefix, 0);
  for (let i = 0; i < files.length; i += 100) {
    await supabaseAdmin.storage.from(BUCKET).remove(files.slice(i, i + 100));
  }
}

/** Remove all uploaded files that belong to a class (assignments, submissions, chat). */
export async function removeClassFiles(classCode: string): Promise<void> {
  await Promise.all(
    ["assignments", "submissions", "chat"].map((kind) => removeFolder(`${kind}/${classCode}`)),
  );
}

/** Remove the files one student uploaded in the given classes. */
export async function removeStudentFiles(userId: string, classCodes: string[]): Promise<void> {
  for (const code of classCodes) {
    await removeFolder(`submissions/${code}/${userId}`);
    await removeFolder(`chat/${code}/${userId}`);
  }
}
