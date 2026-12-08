import { afterEach, describe, expect, it, vi } from "vitest";
import {
  nicknameKey,
  nicknameClaimId,
  claimNickname,
} from "../src/services/nicknames.js";
import { NicknameClaim } from "../src/models/Nickname.js";
afterEach(() => vi.restoreAllMocks());
describe("leaderboard nickname ownership", () => {
  it("matches case, Unicode forms and repeated spaces within a version", () => {
    expect(nicknameKey("  ＰＡＷＡＲＡ   Silva  ")).toBe("pawara silva");
    expect(nicknameClaimId("v1", "Éva")).toBe(
      nicknameClaimId("v1", "E\u0301VA"),
    );
    expect(nicknameClaimId("v1", "නම")).not.toBe(nicknameClaimId("v2", "නම"));
  });
  it("allows an owned-session retry, including preserved legacy owners", async () => {
    vi.spyOn(NicknameClaim, "findOneAndUpdate").mockResolvedValue({
      owners: ["guest-a", "guest-b"],
    });
    await expect(
      claimNickname("v1", "Name", "guest-b", {}),
    ).resolves.toBeUndefined();
  });
  it("rejects a competing guest even if an availability check was green", async () => {
    vi.spyOn(NicknameClaim, "findOneAndUpdate").mockResolvedValue({
      owners: ["guest-a"],
    });
    await expect(
      claimNickname("v1", "Name", "guest-b", {}),
    ).rejects.toMatchObject({ status: 409 });
  });
});
