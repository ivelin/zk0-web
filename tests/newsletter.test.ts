import { beforeEach, describe, expect, it, vi } from "vitest";
import { installMockDb, mem } from "./helpers/mock-db";

vi.mock("@/lib/email", async () => {
  const actual = await vi.importActual<typeof import("@/lib/email")>(
    "@/lib/email",
  );
  return actual;
});

import { clearMockEmails, getMockEmails } from "@/lib/email";
import {
  confirmToken,
  lookupConfirmToken,
  subscribe,
  unsubscribeToken,
} from "@/lib/newsletter";
import { POST as subscribePost } from "@/app/api/newsletter/route";
import {
  GET as confirmGet,
  POST as confirmPost,
} from "@/app/api/newsletter/confirm/route";
import {
  GET as unsubGet,
  POST as unsubPost,
} from "@/app/api/newsletter/unsubscribe/route";
import { GET as getZk0bot } from "@/app/get-zk0bot.sh/route";

beforeEach(() => {
  installMockDb();
  clearMockEmails();
  process.env.EMAIL_MODE = "mock";
  process.env.SITE_URL = "https://zk0.bot";
});

function tokenFromEmail(index = 0): { confirm: string; unsub: string } {
  const mail = getMockEmails()[index]!;
  const confirm = mail.html.match(/token=([a-f0-9]+)/)![1]!;
  const unsub = mail.headers!["List-Unsubscribe"]!.match(/token=([a-f0-9]+)/)![1]!;
  return { confirm, unsub };
}

describe("newsletter subscribe", () => {
  it("honeypot returns silent success and does not write", async () => {
    const res = await subscribe("bot@example.com", "https://spam.test", "1.1.1.1");
    expect(res).toEqual({ success: true, pending: true });
    expect(mem.subs).toHaveLength(0);
    expect(getMockEmails()).toHaveLength(0);
  });

  it("validates email", async () => {
    const res = await subscribe("not-an-email", "", "1.1.1.1");
    expect(res).toMatchObject({ success: false, status: 400 });
  });

  it("upserts pending subscriber and sends double opt-in", async () => {
    const res = await subscribe("Person@Example.COM", "", "8.8.8.8");
    expect(res).toEqual({ success: true, pending: true });
    expect(mem.subs[0]!.email).toBe("person@example.com");
    expect(mem.subs[0]!.status).toBe("pending");
    expect(mem.subs[0]!.confirm_token_expires_at!.getTime()).toBeGreaterThan(
      Date.now() + 23 * 60 * 60 * 1000,
    );
    const mail = getMockEmails()[0]!;
    expect(mail.to).toBe("person@example.com");
    expect(mail.headers!["List-Unsubscribe-Post"]).toBe(
      "List-Unsubscribe=One-Click",
    );
    expect(mail.headers!["List-Unsubscribe"]).toContain(
      "/api/newsletter/unsubscribe/",
    );
  });

  it("rate-limits after 5 requests in the window", async () => {
    for (let i = 0; i < 5; i++) {
      const r = await subscribe(`ok${i}@zk0.bot`, "", "9.9.9.9");
      expect(r.success).toBe(true);
    }
    const blocked = await subscribe("last@zk0.bot", "", "9.9.9.9");
    expect(blocked).toMatchObject({ success: false, status: 429 });
  });

  it("rejects invalid JSON", async () => {
    const res = await subscribePost(
      new Request("https://zk0.bot/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{",
      }),
    );
    expect(res.status).toBe(400);
  });

  it("POST /api/newsletter wires JSON", async () => {
    const req = new Request("https://zk0.bot/api/newsletter", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "10.0.0.1" },
      body: JSON.stringify({ email: "a@b.co", website: "" }),
    });
    const res = await subscribePost(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).toEqual({ success: true, pending: true });
  });

  it("POST /api/newsletter honeypot", async () => {
    const req = new Request("https://zk0.bot/api/newsletter", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "a@b.co", website: "http://x" }),
    });
    const res = await subscribePost(req);
    expect(res.status).toBe(200);
    expect(mem.subs).toHaveLength(0);
  });

  it("returns 429 via API", async () => {
    for (let i = 0; i < 5; i++) {
      await subscribePost(
        new Request("https://zk0.bot/api/newsletter", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-forwarded-for": "11.11.11.11",
          },
          body: JSON.stringify({ email: `n${i}@zk0.bot` }),
        }),
      );
    }
    const res = await subscribePost(
      new Request("https://zk0.bot/api/newsletter", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "11.11.11.11",
        },
        body: JSON.stringify({ email: "too@zk0.bot" }),
      }),
    );
    expect(res.status).toBe(429);
  });
});

describe("confirm", () => {
  it("POST confirms and GET does not mutate", async () => {
    await subscribe("c@zk0.bot", "", "1.2.3.4");
    const { confirm } = tokenFromEmail();
    const getRes = await confirmGet();
    expect(getRes.status).toBe(405);
    expect(mem.subs[0]!.status).toBe("pending");

    const form = new FormData();
    form.set("token", confirm);
    const post = await confirmPost(
      new Request("https://zk0.bot/api/newsletter/confirm", {
        method: "POST",
        body: form,
      }),
    );
    expect(post.status).toBe(303);
    expect(mem.subs[0]!.status).toBe("confirmed");
    expect(mem.subs[0]!.confirm_token_hash).toBeNull();
  });

  it("lookupConfirmToken is a read-only check", async () => {
    await subscribe("look@zk0.bot", "", "1.2.3.4");
    const { confirm } = tokenFromEmail();
    expect(await lookupConfirmToken(confirm)).toBe(true);
    expect(mem.subs[0]!.status).toBe("pending");
    expect(await lookupConfirmToken("")).toBe(false);
  });

  it("rejects expired tokens", async () => {
    await subscribe("e@zk0.bot", "", "1.2.3.4");
    mem.subs[0]!.confirm_token_expires_at = new Date(Date.now() - 1000);
    const { confirm } = tokenFromEmail();
    expect(await confirmToken(confirm)).toBe(false);
    expect(mem.subs[0]!.status).toBe("pending");
  });
});

describe("unsubscribe", () => {
  it("POST unsubscribes; GET does not mutate", async () => {
    await subscribe("u@zk0.bot", "", "1.2.3.4");
    const { unsub } = tokenFromEmail();
    const getRes = await unsubGet();
    expect(getRes.status).toBe(405);
    expect(mem.subs[0]!.status).toBe("pending");

    const form = new FormData();
    form.set("token", unsub);
    const post = await unsubPost(
      new Request("https://zk0.bot/api/newsletter/unsubscribe", {
        method: "POST",
        headers: { accept: "text/html" },
        body: form,
      }),
    );
    expect(post.status).toBe(303);
    expect(mem.subs[0]!.status).toBe("unsubscribed");
  });

  it("RFC 8058 one-click", async () => {
    await subscribe("rfc@zk0.bot", "", "1.2.3.4");
    const { unsub } = tokenFromEmail();
    const post = await unsubPost(
      new Request(
        `https://zk0.bot/api/newsletter/unsubscribe/?token=${unsub}`,
        {
          method: "POST",
          headers: {
            "content-type": "application/x-www-form-urlencoded",
          },
          body: "List-Unsubscribe=One-Click",
        },
      ),
    );
    expect(post.status).toBe(200);
    expect(post.status).toBeLessThan(300);
    const json = await post.json();
    expect(json).toEqual({ success: true, unsubscribed: true });
    expect(mem.subs[0]!.status).toBe("unsubscribed");
  });

  it("pending resubmit uses the latest List-Unsubscribe token", async () => {
    await subscribe("again@zk0.bot", "", "5.5.5.5");
    await subscribe("again@zk0.bot", "", "5.5.5.5");
    const first = tokenFromEmail(0);
    const second = tokenFromEmail(1);
    expect(second.unsub).not.toBe(first.unsub);
    const post = await unsubPost(
      new Request(
        `https://zk0.bot/api/newsletter/unsubscribe/?token=${second.unsub}`,
        {
          method: "POST",
          headers: {
            "content-type": "application/x-www-form-urlencoded",
          },
          body: "List-Unsubscribe=One-Click",
        },
      ),
    );
    expect(post.status).toBe(200);
    expect(mem.subs[0]!.status).toBe("unsubscribed");
  });

  it("confirmed resubmit uses the latest List-Unsubscribe token", async () => {
    await subscribe("conf2@zk0.bot", "", "6.6.6.6");
    const first = tokenFromEmail(0);
    expect(await confirmToken(first.confirm)).toBe(true);
    expect(mem.subs[0]!.status).toBe("confirmed");
    await subscribe("conf2@zk0.bot", "", "6.6.6.6");
    expect(mem.subs[0]!.status).toBe("confirmed");
    const second = tokenFromEmail(1);
    const post = await unsubPost(
      new Request(
        `https://zk0.bot/api/newsletter/unsubscribe/?token=${second.unsub}`,
        {
          method: "POST",
          headers: {
            "content-type": "application/x-www-form-urlencoded",
          },
          body: "List-Unsubscribe=One-Click",
        },
      ),
    );
    expect(post.status).toBe(200);
    expect(mem.subs[0]!.status).toBe("unsubscribed");
  });

  it("lib unsubscribeToken works", async () => {
    await subscribe("lib@zk0.bot", "", "1.2.3.4");
    const { unsub } = tokenFromEmail();
    expect(await unsubscribeToken(unsub)).toBe(true);
  });

  it("rejects missing tokens", async () => {
    const confirm = await confirmPost(
      new Request("https://zk0.bot/api/newsletter/confirm", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({}),
      }),
    );
    expect(confirm.status).toBe(400);
    const unsub = await unsubPost(
      new Request("https://zk0.bot/api/newsletter/unsubscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({}),
      }),
    );
    expect(unsub.status).toBe(400);
  });
});

describe("get-zk0bot.sh", () => {
  it("serves raw text/plain", async () => {
    const res = getZk0bot();
    expect(res.headers.get("Content-Type")).toBe("text/plain; charset=utf-8");
    const text = await res.text();
    expect(text.startsWith("#!/bin/bash")).toBe(true);
    expect(text).toContain("zk0bot");
  });
});
