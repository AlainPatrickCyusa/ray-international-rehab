import { beforeEach, describe, expect, it } from "vitest";
import { markThreadRead, desktopAlertsState } from "@/hooks/use-message-notifications";

describe("message notifications", () => {
  beforeEach(() => localStorage.clear());
  it("remembers when a conversation was read, per person", () => {
    markThreadRead("user-a", "team");
    const a = JSON.parse(localStorage.getItem("sm-msg-seen:user-a")!);
    expect(typeof a.team).toBe("string");
    expect(typeof a["__init"]).toBe("string");
    expect(localStorage.getItem("sm-msg-seen:user-b")).toBeNull();
  });
  it("tells other tabs/components that something was read", () => {
    let fired = 0;
    window.addEventListener("sm-msg-seen", () => fired++);
    markThreadRead("user-a", "peer-1");
    expect(fired).toBe(1);
  });
  it("does not crash when the browser has no desktop notifications", () => {
    expect(["on", "off", "blocked", "unsupported"]).toContain(desktopAlertsState());
  });
});
