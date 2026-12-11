import {
  getApds,
  getSafetyChecks,
  getBorrowedItems,
  getElectricals,
} from "@/app/actions/master-keselamatan"
import MasterKeselamatanClient from "./MasterKeselamatanClient"

export default async function MasterKeselamatanPage() {
  const [apds, safetyChecks, borrowedItems, electricals] = await Promise.all([
    getApds(),
    getSafetyChecks(),
    getBorrowedItems(),
    getElectricals(),
  ])

  return (
    <MasterKeselamatanClient
      apds={apds}
      safetyChecks={safetyChecks}
      borrowedItems={borrowedItems}
      electricals={electricals}
    />
  )
}
