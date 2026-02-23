import { NextResponse } from "next/server"
import { seedFirebaseData } from "@/lib/firebase-seed"

export async function POST() {
  try {
    const result = await seedFirebaseData()
    
    if (result) {
      return NextResponse.json({ 
        success: true, 
        message: "Firebase data seeded successfully" 
      })
    } else {
      return NextResponse.json({ 
        success: false, 
        message: "Failed to seed Firebase data" 
      }, { status: 500 })
    }
  } catch (error) {
    console.error("Seed API error:", error)
    return NextResponse.json({ 
      success: false, 
      message: "Internal server error" 
    }, { status: 500 })
  }
}
