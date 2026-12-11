import { getUsers } from "@/app/actions/user"
import { getDepartments } from "@/app/actions/department"
import UserCrudClient from "./UserCrudClient"

export default async function MasterUserPage() {
  const [users, departments] = await Promise.all([getUsers(), getDepartments()])

  return <UserCrudClient users={users} departments={departments} />
}
