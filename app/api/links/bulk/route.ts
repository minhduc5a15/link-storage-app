import { type NextRequest, NextResponse } from "next/server"
import { ObjectId } from "mongodb"
import clientPromise from "@/lib/mongodb"
import type { Link } from "@/lib/types"

export async function DELETE(request: NextRequest) {
  try {
    const { ids } = await request.json()

    if (!ids || !Array.isArray(ids)) {
      return NextResponse.json({ error: "IDs array is required" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("linkStorage")

    const objectIds = ids.map((id) => new ObjectId(id))
    const result = await db.collection<Link>("links").deleteMany({ _id: { $in: objectIds } })

    return NextResponse.json({ deletedCount: result.deletedCount })
  } catch (error) {
    console.error("Error bulk deleting links:", error)
    return NextResponse.json({ error: "Failed to delete links" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { ids, updates } = await request.json()

    if (!ids || !Array.isArray(ids) || !updates) {
      return NextResponse.json({ error: "IDs array and updates are required" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("linkStorage")

    const objectIds = ids.map((id) => new ObjectId(id))
    const result = await db.collection<Link>("links").updateMany(
      { _id: { $in: objectIds } },
      {
        $set: {
          ...updates,
          updatedAt: new Date(),
        },
      },
    )

    return NextResponse.json({ modifiedCount: result.modifiedCount })
  } catch (error) {
    console.error("Error bulk updating links:", error)
    return NextResponse.json({ error: "Failed to update links" }, { status: 500 })
  }
}
