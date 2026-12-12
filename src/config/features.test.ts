import { describe, expect, it } from "vitest";
import { isSignUpEnabled } from "./features";

describe("isSignUpEnabled", () => {
  it('SIGNUP_ENABLED が "true" のときだけ有効', () => {
    expect(isSignUpEnabled({ SIGNUP_ENABLED: "true" })).toBe(true);
  });

  it("未設定なら無効", () => {
    expect(isSignUpEnabled({})).toBe(false);
  });

  it.each(["false", "1", "TRUE", "yes", ""])('"%s" は無効', (value) => {
    expect(isSignUpEnabled({ SIGNUP_ENABLED: value })).toBe(false);
  });
});
