import { type NextRequest, NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"
import type { Link } from "@/lib/types"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { bookmarks, collectionId } = body

    if (!bookmarks || !Array.isArray(bookmarks)) {
      return NextResponse.json({ error: "Invalid bookmarks data" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("linkStorage")

    const linksToInsert: Omit<Link, "_id">[] = bookmarks.map((bookmark: any) => ({
      url: bookmark.url,
      title: bookmark.title || bookmark.name || "Untitled",
      description: bookmark.description || undefined,
      favicon: bookmark.favicon || undefined,
      image: bookmark.image || undefined,
      tags: bookmark.tags || [],
      collectionId: collectionId || undefined,
      isPinned: false,
      clickCount: 0,
      createdAt: new Date(bookmark.dateAdded || Date.now()),
      updatedAt: new Date(),
    }))

    const result = await db.collection<Link>("links").insertMany(linksToInsert)

    return NextResponse.json({
      success: true,
      imported: result.insertedCount,
      links: linksToInsert.map((link, index) => ({
        _id: Object.values(result.insertedIds)[index],
        ...link,
      })),
    })
  } catch (error) {
    console.error("Error importing bookmarks:", error)
    return NextResponse.json({ error: "Failed to import bookmarks" }, { status: 500 })
  }
}
