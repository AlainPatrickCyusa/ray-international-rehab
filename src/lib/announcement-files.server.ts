type FileAccess = {
  findPublishedFile: (id: string) => Promise<string | null>;
  signFile: (path: string, expiresIn: number) => Promise<string | null>;
};

/** Only a file attached to an existing public announcement may be signed. */
export async function resolveAnnouncementFile(id: string, access: FileAccess) {
  const file = await access.findPublishedFile(id);
  if (!file?.startsWith("storage:")) return null;
  const path = file.slice("storage:".length);
  if (!path || path.split("/").some((part) => !part || part === "." || part === "..")) return null;
  return access.signFile(path, 300);
}