import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { alertSettingsDirty } from "../src/lib/alertRules.ts";

const infos = [
  { id: "error_rate", default: { enabled: true, severity: "warning", threshold: 5, window_s: 300 } },
  { id: "cert_expiry", default: { enabled: false, severity: "critical", threshold: 14 } },
];
const saved = {
  cooldown_s: 1800, send_resolved: true, language: "en", public_url: "",
  rules: { error_rate: { window_s: 300, threshold: 5, severity: "warning", enabled: true } },
};
const copy = (v) => structuredClone(v);

describe("alertSettingsDirty", () => {
  it("is clean for an unchanged copy, whatever the key order", () => {
    assert.equal(alertSettingsDirty(saved, copy(saved), infos), false);
  });

  it("sees a changed global setting", () => {
    assert.equal(alertSettingsDirty(saved, { ...copy(saved), cooldown_s: 600 }, infos), true);
    assert.equal(alertSettingsDirty(saved, { ...copy(saved), language: "ko" }, infos), true);
  });

  it("sees a changed rule", () => {
    const draft = copy(saved);
    draft.rules.error_rate.threshold = 10;
    assert.equal(alertSettingsDirty(saved, draft, infos), true);
  });

  it("sees a change to a rule that only had its default", () => {
    const draft = copy(saved);
    draft.rules.cert_expiry = { ...infos[1].default, enabled: true };
    assert.equal(alertSettingsDirty(saved, draft, infos), true);
  });

  it("is clean when a rule's default was copied in and changed back", () => {
    const draft = copy(saved);
    draft.rules.cert_expiry = { ...infos[1].default, enabled: true };
    draft.rules.cert_expiry = { ...draft.rules.cert_expiry, enabled: false };
    assert.equal(alertSettingsDirty(saved, draft, infos), false);
  });
});
