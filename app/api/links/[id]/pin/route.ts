import { type NextRequest, NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"
import { ObjectId } from "mongodb"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const { isPinned } = body

    const client = await clientPromise
    const db = client.db("linkStorage")

    const result = await db.collection("links").updateOne(
      { _id: new ObjectId(params.id) },
      {
        $set: {
          isPinned: isPinned,
          updatedAt: new Date(),
        },
      },
    )

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Link not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error updating pin status:", error)
    return NextResponse.json({ error: "Failed to update pin status" }, { status: 500 })
  }
}
