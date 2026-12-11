import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { jsaPayloadSchema } from "../lib/validations/jsa"
import { memberPermitSchema } from "../lib/validations/member-permit"
import { quizPayloadSchema, parseChoicesJson } from "../lib/quiz-utils"

describe("JSA 3-Level Hierarchy Validation (jsaPayloadSchema)", () => {
  it("menerima JSA lengkap dengan tahapan -> bahaya -> pengendalian dan peralatan", () => {
    const res = jsaPayloadSchema.safeParse({
      isElectrical: true,
      tahapan: [
        {
          text: "Persiapan area & LOTO",
          urutan: 1,
          bahaya: [
            {
              text: "Tersengat arus listrik",
              urutan: 1,
              pengendalian: [
                { text: "Pasang LOTO dan ukur tegangan nol", urutan: 1 },
              ],
            },
          ],
        },
      ],
      peralatan: [
        {
          nama: "Mesin Las Inverter",
          itemSafety: "Kabel terisolasi baik",
          jumlah: 2,
          imageUrl: "",
        },
      ],
      electricalIds: ["elec-1"],
      electricalNotes: "Menggunakan panel IP65",
    })
    assert.equal(res.success, true)
  })

  it("menolak JSA tanpa tahapan kerja atau tanpa daftar peralatan", () => {
    const res = jsaPayloadSchema.safeParse({
      isElectrical: false,
      tahapan: [],
      peralatan: [],
    })
    assert.equal(res.success, false)
  })
})

describe("Member Permit Validation (memberPermitSchema)", () => {
  it("menerima pendaftaran pekerja vendor yang valid", () => {
    const res = memberPermitSchema.safeParse({
      picVendor: "Ahmad Fauzi",
      members: [
        {
          name: "Slamet Riyadi",
          idCardNumber: "3201012345678901",
          position: "Welder",
          phone: "08123456789",
          isHealthy: true,
        },
      ],
    })
    assert.equal(res.success, true)
  })

  it("menolak jika daftar pekerja kosong", () => {
    const res = memberPermitSchema.safeParse({
      picVendor: "Ahmad Fauzi",
      members: [],
    })
    assert.equal(res.success, false)
  })
})

describe("Quiz Payload & Utils (quizPayloadSchema, parseChoicesJson)", () => {
  it("mengharuskan tepat 1 kunci jawaban benar", () => {
    const twoCorrect = quizPayloadSchema.safeParse({
      question: "Apa fungsi APAR tipe CO2?",
      choices: [
        { text: "Memadamkan kebakaran listrik", isCorrect: true },
        { text: "Memadamkan kebakaran kelas C", isCorrect: true },
      ],
    })
    assert.equal(twoCorrect.success, false)

    const oneCorrect = quizPayloadSchema.safeParse({
      question: "Apa fungsi APAR tipe CO2?",
      choices: [
        { text: "Memadamkan kebakaran listrik", isCorrect: true },
        { text: "Untuk menyiram tanaman", isCorrect: false },
      ],
    })
    assert.equal(oneCorrect.success, true)
  })

  it("mem-parsing JSON choices dengan aman", () => {
    const parsed = parseChoicesJson('[{"text":"A","isCorrect":true}]')
    assert.ok(Array.isArray(parsed))
    assert.equal(parseChoicesJson("bukan-json"), null)
    assert.equal(parseChoicesJson(null), null)
  })
})
