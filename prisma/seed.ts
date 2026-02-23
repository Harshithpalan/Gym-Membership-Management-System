import { PrismaClient } from '../src/generated/prisma'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 12)
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@gym.com' },
    update: {},
    create: {
      email: 'admin@gym.com',
      password: hashedPassword,
      name: 'Admin User',
      role: 'ADMIN',
    },
  })

  console.log('Created admin user:', admin)

  // Create membership plans
  const monthlyPlan = await prisma.plan.upsert({
    where: { name: 'Monthly' },
    update: {},
    create: {
      name: 'Monthly',
      durationDays: 30,
      price: 99,
    },
  })

  const quarterlyPlan = await prisma.plan.upsert({
    where: { name: 'Quarterly' },
    update: {},
    create: {
      name: 'Quarterly',
      durationDays: 90,
      price: 249,
    },
  })

  const yearlyPlan = await prisma.plan.upsert({
    where: { name: 'Yearly' },
    update: {},
    create: {
      name: 'Yearly',
      durationDays: 365,
      price: 999,
    },
  })

  console.log('Created plans:', { monthlyPlan, quarterlyPlan, yearlyPlan })

  // Create sample members
  const members = [
    {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '+1234567890',
      planId: monthlyPlan.id,
      joinDate: new Date('2024-01-01'),
      expiryDate: new Date('2024-02-01'),
      status: 'ACTIVE' as const,
      createdById: admin.id,
    },
    {
      name: 'Jane Smith',
      email: 'jane@example.com',
      phone: '+1234567891',
      planId: quarterlyPlan.id,
      joinDate: new Date('2023-12-01'),
      expiryDate: new Date('2024-01-20'),
      status: 'EXPIRING_SOON' as const,
      createdById: admin.id,
    },
    {
      name: 'Mike Johnson',
      email: 'mike@example.com',
      phone: '+1234567892',
      planId: yearlyPlan.id,
      joinDate: new Date('2023-01-01'),
      expiryDate: new Date('2023-12-31'),
      status: 'EXPIRED' as const,
      createdById: admin.id,
    },
    {
      name: 'Sarah Wilson',
      email: 'sarah@example.com',
      phone: '+1234567893',
      planId: monthlyPlan.id,
      joinDate: new Date('2024-01-15'),
      expiryDate: new Date('2024-02-15'),
      status: 'ACTIVE' as const,
      createdById: admin.id,
    },
    {
      name: 'Tom Brown',
      email: 'tom@example.com',
      phone: '+1234567894',
      planId: quarterlyPlan.id,
      joinDate: new Date('2023-11-01'),
      expiryDate: new Date('2024-02-01'),
      status: 'ACTIVE' as const,
      createdById: admin.id,
    },
  ]

  for (const memberData of members) {
    await prisma.member.create({
      data: memberData,
    })
  }

  console.log('Created sample members')

  // Create sample payments
  const samplePayments = [
    { memberId: '1', amount: 99, status: 'PAID' as const, monthKey: '2024-01' },
    { memberId: '2', amount: 249, status: 'PAID' as const, monthKey: '2024-01' },
    { memberId: '3', amount: 999, status: 'PAID' as const, monthKey: '2023-12' },
    { memberId: '4', amount: 99, status: 'PAID' as const, monthKey: '2024-01' },
    { memberId: '5', amount: 149, status: 'PENDING' as const, monthKey: '2024-01' },
  ]

  for (const paymentData of samplePayments) {
    await prisma.payment.create({
      data: {
        ...paymentData,
        receiptNumber: `RCPT-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      },
    })
  }

  console.log('Created sample payments')

  console.log('Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
