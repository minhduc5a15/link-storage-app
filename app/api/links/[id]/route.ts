import { type NextRequest, NextResponse } from "next/server"
import { ObjectId } from "mongodb"
import clientPromise from "@/lib/mongodb"
import type { Link } from "@/lib/types"

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const client = await clientPromise
    const db = client.db("linkStorage")

    const result = await db.collection<Link>("links").deleteOne({ _id: new ObjectId(params.id) })

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Link not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Link deleted successfully" })
  } catch (error) {
    console.error("Error deleting link:", error)
    return NextResponse.json({ error: "Failed to delete link" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const { url, title, description, favicon, image, tags } = body

    if (!url || !title) {
      return NextResponse.json({ error: "URL and title are required" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("linkStorage")

    const result = await db.collection<Link>("links").updateOne(
      { _id: new ObjectId(params.id) },
      {
        $set: {
          url,
          title,
          description,
          favicon,
          image,
          tags: tags || [],
          updatedAt: new Date(),
        },
      },
    )

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Link not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Link updated successfully" })
  } catch (error) {
    console.error("Error updating link:", error)
    return NextResponse.json({ error: "Failed to update link" }, { status: 500 })
  }
}
