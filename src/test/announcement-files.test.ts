import { describe, expect, it, vi } from "vitest";
import { resolveAnnouncementFile } from "@/lib/announcement-files.server";

describe("Published announcement file access", () => {
  it("signs only the attachment returned by the published announcement lookup for five minutes", async () => {
    const findPublishedFile = vi.fn().mockResolvedValue("storage:notice.pdf");
    const signFile = vi.fn().mockResolvedValue("https://example.test/temporary-link");
    expect(await resolveAnnouncementFile("announcement-id", { findPublishedFile, signFile })).toBe("https://example.test/temporary-link");
    expect(findPublishedFile).toHaveBeenCalledWith("announcement-id");
    expect(signFile).toHaveBeenCalledExactlyOnceWith("notice.pdf", 300);
  });
  it("does not sign a file when the announcement was removed or does not exist", async () => {
    const signFile = vi.fn();
    expect(await resolveAnnouncementFile("missing-id", { findPublishedFile: async () => null, signFile })).toBeNull();
    expect(signFile).not.toHaveBeenCalled();
  });
  it("does not sign external links", async () => {
    const signFile = vi.fn();
    expect(await resolveAnnouncementFile("id", { findPublishedFile: async () => "https://example.test/notice.pdf", signFile })).toBeNull();
    expect(signFile).not.toHaveBeenCalled();
  });
  it("rejects empty and traversal paths", async () => {
    const signFile = vi.fn();
    for (const file of ["storage:", "storage:../private.pdf", "storage:/private.pdf"]) {
      expect(await resolveAnnouncementFile("id", { findPublishedFile: async () => file, signFile })).toBeNull();
    }
    expect(signFile).not.toHaveBeenCalled();
  });
});