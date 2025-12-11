import { PrismaClient } from '@prisma/client'
import { PrismaLibSql } from '@prisma/adapter-libsql'
import bcrypt from 'bcryptjs'

const adapter = new PrismaLibSql({
  url: 'file:./prisma/dev.db'
})

const prisma = new PrismaClient({
  adapter
})

async function main() {
  console.log('🌱 Seeding database...')

  // Create users
  const adminPassword = await bcrypt.hash('admin123', 10)
  const creatorPassword = await bcrypt.hash('creator123', 10)
  const testerPassword = await bcrypt.hash('tester123', 10)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@sudoctf.com' },
    update: {},
    create: {
      email: 'admin@sudoctf.com',
      password: adminPassword,
      name: 'Admin User',
      role: 'admin',
    },
  })

  const creator = await prisma.user.upsert({
    where: { email: 'creator@sudoctf.com' },
    update: {},
    create: {
      email: 'creator@sudoctf.com',
      password: creatorPassword,
      name: 'Challenge Creator',
      role: 'creator',
    },
  })

  const tester = await prisma.user.upsert({
    where: { email: 'tester@sudoctf.com' },
    update: {},
    create: {
      email: 'tester@sudoctf.com',
      password: testerPassword,
      name: 'Challenge Tester',
      role: 'tester',
    },
  })

  console.log('✅ Created users:', { admin, creator, tester })

  // Create sample challenges
  const challenge1 = await prisma.challenge.create({
    data: {
      title: 'SQL Injection Basics',
      description: 'Learn the fundamentals of SQL injection attacks by exploiting a vulnerable login form.',
      category: 'Web',
      difficulty: 'Easy',
      status: 'Testing',
      expectedFlag: 'FLAG{sql_1nj3ct10n_m4st3r}',
      deploymentNotes: 'Deploy using Docker: docker-compose up -d',
      devNotes: 'Make sure to sanitize inputs in the production version',
      version: '1.0',
      createdBy: creator.id,
    },
  })

  const challenge2 = await prisma.challenge.create({
    data: {
      title: 'RSA Encryption Challenge',
      description: 'Decrypt the message encrypted with a weak RSA key.',
      category: 'Crypto',
      difficulty: 'Medium',
      status: 'Draft',
      expectedFlag: 'FLAG{rs4_1s_n0t_s3cur3_w1th_sm4ll_pr1m3s}',
      deploymentNotes: 'No deployment needed - static challenge',
      devNotes: 'Provide public key and encrypted message in challenge files',
      version: '1.0',
      createdBy: creator.id,
    },
  })

  const challenge3 = await prisma.challenge.create({
    data: {
      title: 'Buffer Overflow Exploit',
      description: 'Exploit a buffer overflow vulnerability to gain shell access.',
      category: 'Pwn',
      difficulty: 'Hard',
      status: 'Approved',
      expectedFlag: 'FLAG{buff3r_0v3rfl0w_pwn3d}',
      deploymentNotes: 'Deploy on Ubuntu 20.04 with ASLR disabled',
      devNotes: 'Binary compiled with gcc -fno-stack-protector',
      version: '2.1',
      createdBy: admin.id,
    },
  })

  console.log('✅ Created challenges:', { challenge1, challenge2, challenge3 })

  // Create sample feedback
  await prisma.feedback.create({
    data: {
      challengeId: challenge1.id,
      userId: tester.id,
      notes: 'Great beginner challenge! Clear instructions and well-structured.',
      logs: 'Tested on Chrome and Firefox - both work perfectly',
      result: 'pass',
    },
  })

  await prisma.feedback.create({
    data: {
      challengeId: challenge1.id,
      userId: admin.id,
      notes: 'Consider adding hints for complete beginners',
      logs: null,
      result: 'pass',
    },
  })

  await prisma.feedback.create({
    data: {
      challengeId: challenge3.id,
      userId: tester.id,
      notes: 'Very challenging! Took me 3 hours to solve.',
      logs: 'Exploit works on Ubuntu 20.04 but fails on 22.04',
      result: 'pass',
    },
  })

  console.log('✅ Created feedback entries')

  console.log('\n🎉 Seeding completed!')
  console.log('\n📝 Test credentials:')
  console.log('Admin: admin@sudoctf.com / admin123')
  console.log('Creator: creator@sudoctf.com / creator123')
  console.log('Tester: tester@sudoctf.com / tester123')
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
