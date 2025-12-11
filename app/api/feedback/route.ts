import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { challengeId, notes, logs, result } = body

    if (!challengeId || !notes || !result) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const user = session.user as any

    const feedback = await prisma.feedback.create({
      data: {
        challengeId,
        userId: user.id,
        notes,
        logs: logs || null,
        result
      }
    })

    return NextResponse.json(feedback, { status: 201 })
  } catch (error) {
    console.error('Error creating feedback:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
