import { describe, it } from "node:test"
import assert from "node:assert/strict"
import {
  createPermitSchema,
  verifyPermitSchema,
  reapprovePermitSchema,
} from "../lib/validations/permit"
import {
  normalizePermitTab,
  normalizeSortField,
  normalizeSortOrder,
  TAB_TO_STATUS,
} from "../lib/queries/permits"

describe("Permit Validations (createPermitSchema)", () => {
  const validBase = {
    workName: "Pengelasan Pipa Steam",
    location: "Area Boiler Lantai 2",
    startDate: "2026-12-15",
    endDate: "2026-12-20",
    vendorId: "vendor-1",
    picId: "pic-1",
    pengawasId: "pengawas-1",
    poNumber: "PO-2026-001",
    spkNumber: "",
  }

  it("menerima payload permit valid dengan Nomor PO", () => {
    const res = createPermitSchema.safeParse(validBase)
    assert.equal(res.success, true)
  })

  it("menerima payload permit valid dengan Nomor SPK tanpa PO", () => {
    const res = createPermitSchema.safeParse({
      ...validBase,
      poNumber: "",
      spkNumber: "SPK-2026-009",
    })
    assert.equal(res.success, true)
  })

  it("menolak permit jika PO dan SPK keduanya kosong", () => {
    const res = createPermitSchema.safeParse({
      ...validBase,
      poNumber: "   ",
      spkNumber: "",
    })
    assert.equal(res.success, false)
    if (!res.success) {
      assert.match(res.error.issues[0].message, /Nomor PO atau Nomor SPK/)
    }
  })

  it("menolak permit jika endDate lebih awal dari startDate", () => {
    const res = createPermitSchema.safeParse({
      ...validBase,
      startDate: "2026-12-20",
      endDate: "2026-12-15",
    })
    assert.equal(res.success, false)
    if (!res.success) {
      assert.equal(res.error.issues[0].path[0], "endDate")
    }
  })
})

describe("Permit Verification & Reapprove Schemas", () => {
  it("menolak keputusan reject tanpa alasan (remark)", () => {
    const res = verifyPermitSchema.safeParse({
      action: "verify-she",
      decision: "reject",
      remark: "   ",
    })
    assert.equal(res.success, false)
  })

  it("menerima keputusan approve oleh SHE dengan isHighRisk", () => {
    const res = verifyPermitSchema.safeParse({
      action: "verify-she",
      decision: "approve",
      isHighRisk: true,
      remark: "Wajib standby APAR",
    })
    assert.equal(res.success, true)
  })

  it("memvalidasi rentang tanggal pada reapprovePermitSchema", () => {
    const invalid = reapprovePermitSchema.safeParse({
      startDate: "2026-12-25",
      endDate: "2026-12-20",
    })
    assert.equal(invalid.success, false)

    const valid = reapprovePermitSchema.safeParse({
      workName: "Pengelasan Pipa Revisi",
      startDate: "2026-12-20",
      endDate: "2026-12-25",
    })
    assert.equal(valid.success, true)
  })
})

describe("Permit Query Helpers", () => {
  it("menormalisasi tab permit dan memetakan ke PermitStatus", () => {
    assert.equal(normalizePermitTab("OPEN"), "open")
    assert.equal(normalizePermitTab("archived"), "archived")
    assert.equal(normalizePermitTab("unknown"), "pending")
    assert.equal(TAB_TO_STATUS.archived, "CLOSED")
    assert.equal(TAB_TO_STATUS.open, "OPEN")
  })

  it("menormalisasi sortBy dan sortOrder secara aman", () => {
    assert.equal(normalizeSortField("vendor"), "vendor")
    assert.equal(normalizeSortField("sql_injection"), "createdAt")
    assert.equal(normalizeSortOrder("asc"), "asc")
    assert.equal(normalizeSortOrder("random"), "desc")
  })
})
