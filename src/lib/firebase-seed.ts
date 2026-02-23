import { firestoreDb } from "./firebase"
import bcrypt from "bcryptjs"

export const seedFirebaseData = async () => {
  try {
    console.log("Seeding Firebase data...")

    // Create admin user
    const hashedPassword = await bcrypt.hash("admin123", 12)
    const adminUser = {
      email: "admin@gym.com",
      password: hashedPassword,
      name: "Admin User",
      role: "ADMIN",
      createdAt: new Date(),
      updatedAt: new Date()
    }

    const existingAdmin = await firestoreDb.getUserByEmail("admin@gym.com")
    if (!existingAdmin) {
      await firestoreDb.createUser(adminUser)
      console.log("✅ Admin user created")
    } else {
      console.log("ℹ️ Admin user already exists")
    }

    // Create plans
    const plans = [
      {
        name: "Monthly",
        durationDays: 30,
        price: 99
      },
      {
        name: "Quarterly", 
        durationDays: 90,
        price: 249
      },
      {
        name: "Yearly",
        durationDays: 365,
        price: 999
      }
    ]

    const existingPlans = await firestoreDb.getPlans()
    if (existingPlans.length === 0) {
      for (const plan of plans) {
        await firestoreDb.addPlan(plan)
      }
      console.log("✅ Plans created")
    } else {
      console.log("ℹ️ Plans already exist")
    }

    // Create sample members
    const members = [
      {
        name: "John Doe",
        email: "john@example.com",
        phone: "+1234567890",
        planId: "monthly",
        joinDate: new Date("2024-01-01"),
        expiryDate: new Date("2024-02-01"),
        status: "ACTIVE"
      },
      {
        name: "Jane Smith",
        email: "jane@example.com", 
        phone: "+1234567891",
        planId: "quarterly",
        joinDate: new Date("2023-12-01"),
        expiryDate: new Date("2024-01-20"),
        status: "EXPIRING_SOON"
      },
      {
        name: "Mike Johnson",
        email: "mike@example.com",
        phone: "+1234567892", 
        planId: "yearly",
        joinDate: new Date("2023-01-01"),
        expiryDate: new Date("2023-12-31"),
        status: "EXPIRED"
      }
    ]

    const existingMembers = await firestoreDb.getMembers()
    if (existingMembers.length === 0) {
      for (const member of members) {
        await firestoreDb.addMember(member)
      }
      console.log("✅ Sample members created")
    } else {
      console.log("ℹ️ Members already exist")
    }

    // Create sample payments
    const payments = [
      {
        memberName: "John Doe",
        amount: 99,
        status: "PAID",
        paidAt: new Date("2024-01-15"),
        monthKey: "2024-01",
        receiptNumber: "RCPT-2024-ABC123"
      },
      {
        memberName: "Jane Smith",
        amount: 249,
        status: "PAID", 
        paidAt: new Date("2024-01-14"),
        monthKey: "2024-01",
        receiptNumber: "RCPT-2024-DEF456"
      },
      {
        memberName: "Mike Johnson",
        amount: 199,
        status: "PENDING",
        paidAt: new Date("2024-01-13"),
        monthKey: "2024-01", 
        receiptNumber: "RCPT-2024-GHI789"
      }
    ]

    const existingPayments = await firestoreDb.getPayments()
    if (existingPayments.length === 0) {
      for (const payment of payments) {
        await firestoreDb.addPayment(payment)
      }
      console.log("✅ Sample payments created")
    } else {
      console.log("ℹ️ Payments already exist")
    }

    // Create sample attendance
    const attendance = [
      {
        memberId: "1",
        memberName: "John Doe",
        date: new Date(),
        present: true,
        viaQr: false
      },
      {
        memberId: "2", 
        memberName: "Jane Smith",
        date: new Date(),
        present: true,
        viaQr: true
      },
      {
        memberId: "3",
        memberName: "Mike Johnson", 
        date: new Date(),
        present: false,
        viaQr: false
      }
    ]

    const existingAttendance = await firestoreDb.getAttendance()
    if (existingAttendance.length === 0) {
      for (const record of attendance) {
        await firestoreDb.addAttendance(record)
      }
      console.log("✅ Sample attendance created")
    } else {
      console.log("ℹ️ Attendance records already exist")
    }

    console.log("🎉 Firebase data seeding completed!")
    return true
  } catch (error) {
    console.error("❌ Error seeding Firebase data:", error)
    return false
  }
}
