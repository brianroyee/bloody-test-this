import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { Navbar } from '@/components/Navbar'
import { ChallengeForm } from '@/components/ChallengeForm'

export default async function NewChallengePage() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    redirect('/login')
  }

  const user = session.user as any

  // Only admin and creator can access
  if (user.role !== 'admin' && user.role !== 'creator') {
    redirect('/challenges')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Add New Challenge</h1>
        <ChallengeForm mode="create" />
      </div>
    </div>
  )
}
