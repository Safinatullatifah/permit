import { getDepartments } from "@/app/actions/department"
import DepartmentCrudClient from "./DepartmentCrudClient"

export default async function MasterDataPage() {
  const departments = await getDepartments()

  return <DepartmentCrudClient departments={departments} />
}
