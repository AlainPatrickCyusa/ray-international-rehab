import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { LinkifiedText, extractLinks, toHref } from "@/components/linkified-text";

describe("announcement links", () => {
  it("finds links, drops trailing punctuation and duplicates", () => {
    const text = "Register: https://example.com/form. Also see www.ray-rehab.rw, and https://example.com/form.";
    expect(extractLinks(text)).toEqual(["https://example.com/form", "www.ray-rehab.rw"]);
  });
  it("returns nothing for empty text", () => {
    expect(extractLinks(null)).toEqual([]);
    expect(extractLinks("no links here")).toEqual([]);
  });
  it("adds https to bare www links", () => {
    expect(toHref("www.ray-rehab.rw")).toBe("https://www.ray-rehab.rw");
    expect(toHref("http://a.rw")).toBe("http://a.rw");
  });
  it("renders clickable links that open safely in a new tab and keep the other text", () => {
    const html = renderToStaticMarkup(<LinkifiedText text={"Join us at https://meet.example.com/abc, thanks!"} />);
    expect(html).toContain('href="https://meet.example.com/abc"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain("noopener");
    expect(html.replace(/<[^>]+>/g, "")).toBe("Join us at https://meet.example.com/abc, thanks!");
  });
  it("does not turn javascript: text into a link", () => {
    expect(renderToStaticMarkup(<LinkifiedText text={"javascript:alert(1) click"} />)).not.toContain("<a ");
  });
});
