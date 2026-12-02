import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

const { claimGiftAction, getClaimedIds } = await import("@/app/registry/actions");
const { getDb } = await import("@/lib/db");

beforeEach(() => {
  getDb().exec("DELETE FROM gift_claims");
});

describe("claimGiftAction", () => {
  it("claims a gift and reports the updated list", async () => {
    const result = await claimGiftAction("breville", "Dana Whitfield");
    expect(result.ok).toBe(true);
    expect(result.claimedIds).toEqual(["breville"]);
  });

  it("refuses a gift another guest already claimed", async () => {
    await claimGiftAction("breville", "Dana Whitfield");
    const result = await claimGiftAction("breville", "Rowan Hale");

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toMatch(/just claimed/i);
    // The loser still gets the truth back, so their page corrects itself.
    expect(result.claimedIds).toEqual(["breville"]);
  });

  it("refuses to claim the placeholder card", async () => {
    const result = await claimGiftAction("placeholder-6", "Dana");
    expect(result.ok).toBe(false);
    expect(await getClaimedIds()).toEqual([]);
  });

  it("rejects an item id that is not on the registry", async () => {
    const result = await claimGiftAction("not-a-real-gift", "Dana");
    expect(result.ok).toBe(false);
    expect(await getClaimedIds()).toEqual([]);
  });

  it("accepts an anonymous claim, since the name is optional", async () => {
    const result = await claimGiftAction("breville", "   ");
    expect(result.ok).toBe(true);
    expect(await getClaimedIds()).toEqual(["breville"]);
  });

  it("still issues a release code for an anonymous claim", async () => {
    const result = await claimGiftAction("breville");
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.releaseCode).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/);
  });

  it("lets different guests claim different gifts", async () => {
    await claimGiftAction("breville", "Dana");
    await claimGiftAction("ninja", "Rowan");
    expect((await getClaimedIds()).sort()).toEqual(["breville", "ninja"]);
  });
});

const { releaseGiftAction } = await import("@/app/registry/actions");
const { listClaims } = await import("@/lib/db");
const { siteConfig } = await import("@/lib/site-config");

describe.each(["glass-pitcher-set", "gallon-glass-pitcher"])(
  "newly added gift %s",
  (id) => {
    it("is on the registry", () => {
      expect(siteConfig.registry.gifts.some((g) => g.id === id)).toBe(true);
    });

    it("saves the guest's name and a hashed release code", async () => {
      const claim = await claimGiftAction(id, "  Dana Whitfield ");
      expect(claim.ok).toBe(true);

      const [row] = listClaims(getDb());
      expect(row.itemId).toBe(id);
      expect(row.claimedBy).toBe("Dana Whitfield");

      const stored = getDb()
        .prepare("SELECT release_code_hash FROM gift_claims WHERE item_id = ?")
        .get(id) as { release_code_hash: string };
      expect(stored.release_code_hash).toMatch(/^[0-9a-f]{64}$/);
      if (claim.ok) expect(stored.release_code_hash).not.toContain(claim.releaseCode);
    });

    it("releases only with the right code", async () => {
      const claim = await claimGiftAction(id, "Dana");
      if (!claim.ok) throw new Error("claim failed");

      expect((await releaseGiftAction(id, "AAAA-BBBB")).ok).toBe(false);
      expect(await getClaimedIds()).toEqual([id]);
      expect((await releaseGiftAction(id, claim.releaseCode)).ok).toBe(true);
      expect(await getClaimedIds()).toEqual([]);
    });
  },
);

describe("releaseGiftAction", () => {
  it("cancels a claim when given the code from claiming", async () => {
    const claim = await claimGiftAction("breville", "Dana Whitfield");
    expect(claim.ok).toBe(true);
    if (!claim.ok) return;

    const release = await releaseGiftAction("breville", claim.releaseCode);
    expect(release.ok).toBe(true);
    expect(release.claimedIds).toEqual([]);
  });

  it("refuses a wrong code and leaves the claim standing", async () => {
    await claimGiftAction("breville", "Dana Whitfield");
    const release = await releaseGiftAction("breville", "AAAA-BBBB");

    expect(release.ok).toBe(false);
    if (!release.ok) expect(release.message).toMatch(/does not match/i);
    expect(release.claimedIds).toEqual(["breville"]);
  });

  it("frees the gift for the next guest", async () => {
    const claim = await claimGiftAction("breville", "Dana");
    if (!claim.ok) throw new Error("claim failed");
    await releaseGiftAction("breville", claim.releaseCode);

    const second = await claimGiftAction("breville", "Rowan Hale");
    expect(second.ok).toBe(true);
  });

  it("says so when the gift was not claimed", async () => {
    const release = await releaseGiftAction("ninja", "AAAA-BBBB");
    expect(release.ok).toBe(false);
    if (!release.ok) expect(release.message).toMatch(/not currently claimed/i);
  });

  it("rejects an unknown gift id", async () => {
    const release = await releaseGiftAction("not-a-real-gift", "AAAA-BBBB");
    expect(release.ok).toBe(false);
  });
});
