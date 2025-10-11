import { type NextRequest, NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"
import { ObjectId } from "mongodb"
import { nanoid } from "nanoid"
import type { Collection } from "@/lib/types"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const { isPublic } = body

    const client = await clientPromise
    const db = client.db("linkStorage")

    let shareId = null
    if (isPublic) {
      shareId = nanoid(10) // Generate a unique share ID
    }

    const result = await db.collection<Collection>("collections").updateOne(
      { _id: new ObjectId(params.id) },
      {
        $set: {
          isPublic: isPublic,
          shareId: shareId,
          updatedAt: new Date(),
        },
      },
    )

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Collection not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      shareId: shareId,
      shareUrl: shareId ? `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/shared/${shareId}` : null,
    })
  } catch (error) {
    console.error("Error updating collection share status:", error)
    return NextResponse.json({ error: "Failed to update collection share status" }, { status: 500 })
  }
}
