import { getCachedUser } from '@/lib/auth/session'
import { ProfileForm } from '@/components/settings/profile-form'

export default async function ProfilePage() {
  const user = await getCachedUser()
  return <ProfileForm initialUser={user} />
}

