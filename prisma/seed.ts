import { PrismaClient, Role, EmploymentStatus, PayType } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database (development only)...')

  // Seed overtime config
  await prisma.overtimeConfig.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      dailyOvertimeHours: 8.0,
      weeklyOvertimeHours: 44.0,
      payPeriodType: 'biweekly',
    },
  })

  // Admin user
  const adminHash = await bcrypt.hash('Admin1234!', 12)
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@jth.dev' },
    update: {},
    create: {
      email: 'admin@jth.dev',
      passwordHash: adminHash,
      role: Role.ADMIN,
    },
  })

  await prisma.employee.upsert({
    where: { userId: adminUser.id },
    update: {},
    create: {
      userId: adminUser.id,
      employeeCode: 'ADM-001',
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@jth.dev',
      department: 'Administration',
      jobTitle: 'System Administrator',
      employmentStatus: EmploymentStatus.ACTIVE,
      hireDate: new Date('2023-01-01'),
      payType: PayType.SALARY,
    },
  })

  // Employee 1
  const emp1Hash = await bcrypt.hash('Employee1234!', 12)
  const emp1User = await prisma.user.upsert({
    where: { email: 'jane.smith@jth.dev' },
    update: {},
    create: {
      email: 'jane.smith@jth.dev',
      passwordHash: emp1Hash,
      role: Role.EMPLOYEE,
    },
  })

  await prisma.employee.upsert({
    where: { userId: emp1User.id },
    update: {},
    create: {
      userId: emp1User.id,
      employeeCode: 'EMP-001',
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane.smith@jth.dev',
      phone: '604-555-0101',
      department: 'Operations',
      jobTitle: 'Operations Coordinator',
      managerName: 'Admin User',
      employmentStatus: EmploymentStatus.ACTIVE,
      hireDate: new Date('2023-06-15'),
      payType: PayType.HOURLY,
    },
  })

  // Employee 2
  const emp2Hash = await bcrypt.hash('Employee1234!', 12)
  const emp2User = await prisma.user.upsert({
    where: { email: 'carlos.reyes@jth.dev' },
    update: {},
    create: {
      email: 'carlos.reyes@jth.dev',
      passwordHash: emp2Hash,
      role: Role.EMPLOYEE,
    },
  })

  await prisma.employee.upsert({
    where: { userId: emp2User.id },
    update: {},
    create: {
      userId: emp2User.id,
      employeeCode: 'EMP-002',
      firstName: 'Carlos',
      lastName: 'Reyes',
      email: 'carlos.reyes@jth.dev',
      phone: '604-555-0202',
      department: 'Engineering',
      jobTitle: 'Junior Developer',
      managerName: 'Admin User',
      employmentStatus: EmploymentStatus.ACTIVE,
      hireDate: new Date('2024-02-01'),
      payType: PayType.HOURLY,
    },
  })

  console.log('Seed complete.')
  console.log('Dev credentials:')
  console.log('  Admin:    admin@jth.dev / Admin1234!')
  console.log('  Employee: jane.smith@jth.dev / Employee1234!')
  console.log('  Employee: carlos.reyes@jth.dev / Employee1234!')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
