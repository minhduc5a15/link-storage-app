import { type NextRequest, NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"
import type { Collection, Link } from "@/lib/types"

export async function GET(request: NextRequest, { params }: { params: { shareId: string } }) {
  try {
    const client = await clientPromise
    const db = client.db("linkStorage")

    // Find the collection by shareId
    const collection = await db.collection<Collection>("collections").findOne({
      shareId: params.shareId,
      isPublic: true,
    })

    if (!collection) {
      return NextResponse.json({ error: "Shared collection not found or not public" }, { status: 404 })
    }

    // Get links in this collection
    const links = await db
      .collection<Link>("links")
      .find({ collectionId: collection._id })
      .sort({ isPinned: -1, createdAt: -1 })
      .toArray()

    // Remove sensitive data and only return public information
    const publicLinks = links.map((link) => ({
      _id: link._id,
      url: link.url,
      title: link.title,
      description: link.description,
      favicon: link.favicon,
      image: link.image,
      tags: link.tags,
      isPinned: link.isPinned,
      clickCount: link.clickCount,
      createdAt: link.createdAt,
    }))

    const publicCollection = {
      _id: collection._id,
      name: collection.name,
      description: collection.description,
      color: collection.color,
      createdAt: collection.createdAt,
      linkCount: publicLinks.length,
    }

    return NextResponse.json({
      collection: publicCollection,
      links: publicLinks,
    })
  } catch (error) {
    console.error("Error fetching shared collection:", error)
    return NextResponse.json({ error: "Failed to fetch shared collection" }, { status: 500 })
  }
}
