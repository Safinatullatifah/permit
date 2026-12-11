import {
  getSpecialPermits,
  getWorkTypes,
  getSubWorkTypes,
} from "@/app/actions/master-pekerjaan"
import MasterPekerjaanClient from "./MasterPekerjaanClient"

export default async function MasterPekerjaanPage() {
  const [specialPermits, workTypes, subWorkTypes] = await Promise.all([
    getSpecialPermits(),
    getWorkTypes(),
    getSubWorkTypes(),
  ])

  return (
    <MasterPekerjaanClient
      specialPermits={specialPermits}
      workTypes={workTypes}
      subWorkTypes={subWorkTypes}
    />
  )
}
