import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db", () => ({
  db: {},
}));

import { writeAuditLog } from "./audit";

describe("writeAuditLog", () => {
  it("records actorId, action, entity, entityId, and JSON snapshots", async () => {
    const create = vi.fn().mockResolvedValue({ id: "audit-1" });
    await writeAuditLog(
      {
        actorId: "admin-1",
        action: "USER_ROLE_CHANGED",
        entity: "AdminUser",
        entityId: "admin-2",
        before: { role: "CONTENT_ADMIN" },
        after: { role: "PORTFOLIO_MANAGER" },
        ip: "127.0.0.1",
      },
      { auditLog: { create } } as never
    );

    expect(create).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledWith({
      data: {
        actorId: "admin-1",
        action: "USER_ROLE_CHANGED",
        entity: "AdminUser",
        entityId: "admin-2",
        before: { role: "CONTENT_ADMIN" },
        after: { role: "PORTFOLIO_MANAGER" },
        ip: "127.0.0.1",
      },
    });
  });
});
