import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const difficulty = searchParams.get('difficulty')
    const status = searchParams.get('status')

    const where: any = {}
    if (category) where.category = category
    if (difficulty) where.difficulty = difficulty
    if (status) where.status = status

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

    return NextResponse.json(challenges)
  } catch (error) {
    console.error('Error fetching challenges:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const user = session.user as any

  // Check if user is admin or creator
  if (user.role !== 'admin' && user.role !== 'creator') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const body = await request.json()
    const {
      title,
      description,
      category,
      difficulty,
      status,
      expectedFlag,
      deploymentNotes,
      devNotes,
      version
    } = body

    if (!title || !description || !category || !difficulty || !status || !expectedFlag) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const challenge = await prisma.challenge.create({
      data: {
        title,
        description,
        category,
        difficulty,
        status,
        expectedFlag,
        deploymentNotes: deploymentNotes || '',
        devNotes: devNotes || '',
        version: version || '1.0',
        createdBy: user.id
      }
    })

    return NextResponse.json(challenge, { status: 201 })
  } catch (error) {
    console.error('Error creating challenge:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
