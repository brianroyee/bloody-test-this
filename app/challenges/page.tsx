import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { Navbar } from '@/components/Navbar'
import { ChallengeList } from '@/components/ChallengeList'
import { prisma } from '@/lib/prisma'

export default async function ChallengesPage({
  searchParams,
}: {
  searchParams: { category?: string; difficulty?: string; status?: string }
}) {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    redirect('/login')
  }

  // Build filter conditions
  const where: any = {}
  if (searchParams.category) where.category = searchParams.category
  if (searchParams.difficulty) where.difficulty = searchParams.difficulty
  if (searchParams.status) where.status = searchParams.status

  const challenges = await prisma.challenge.findMany({
    where,
    include: {
      creator: {
        select: {
          name: true,
          email: true
        }
      },
      _count: {
        select: {
          feedback: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  })

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <ChallengeList challenges={challenges} />
    </div>
  )
}
