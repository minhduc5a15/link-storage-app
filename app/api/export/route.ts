import { type NextRequest, NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"
import { ObjectId } from "mongodb"
import type { Link, Collection } from "@/lib/types"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const format = searchParams.get("format") || "json"
    const collectionId = searchParams.get("collectionId")

    const client = await clientPromise
    const db = client.db("linkStorage")

    let query = {}
    if (collectionId && collectionId !== "all") {
      if (collectionId === "uncategorized") {
        query = { collectionId: { $exists: false } }
      } else {
        query = { collectionId: new ObjectId(collectionId) }
      }
    }

    const links = await db.collection<Link>("links").find(query).sort({ createdAt: -1 }).toArray()

    // Get collection info if specific collection
    let collectionName = "All Links"
    if (collectionId && collectionId !== "all" && collectionId !== "uncategorized") {
      const collection = await db.collection<Collection>("collections").findOne({ _id: new ObjectId(collectionId) })
      if (collection) {
        collectionName = collection.name
      }
    } else if (collectionId === "uncategorized") {
      collectionName = "Uncategorized"
    }

    if (format === "csv") {
      const csvHeaders = ["Title", "URL", "Description", "Tags", "Created Date", "Click Count", "Is Pinned"]

      const csvRows = links.map((link) => [
        `"${(link.title || "").replace(/"/g, '""')}"`,
        `"${link.url}"`,
        `"${(link.description || "").replace(/"/g, '""')}"`,
        `"${(link.tags || []).join(", ")}"`,
        `"${new Date(link.createdAt).toISOString()}"`,
        `"${link.clickCount || 0}"`,
        `"${link.isPinned ? "Yes" : "No"}"`,
      ])

      const csvContent = [csvHeaders.join(","), ...csvRows.map((row) => row.join(","))].join("\n")

      return new NextResponse(csvContent, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="${collectionName.replace(/[^a-zA-Z0-9]/g, "_")}_links.csv"`,
        },
      })
    }

    // JSON format
    const exportData = {
      exportedAt: new Date().toISOString(),
      collection: collectionName,
      totalLinks: links.length,
      links: links.map((link) => ({
        title: link.title,
        url: link.url,
        description: link.description,
        tags: link.tags,
        favicon: link.favicon,
        image: link.image,
        isPinned: link.isPinned,
        clickCount: link.clickCount,
        createdAt: link.createdAt,
        updatedAt: link.updatedAt,
      })),
    }

    return new NextResponse(JSON.stringify(exportData, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="${collectionName.replace(/[^a-zA-Z0-9]/g, "_")}_links.json"`,
      },
    })
  } catch (error) {
    console.error("Error exporting links:", error)
    return NextResponse.json({ error: "Failed to export links" }, { status: 500 })
  }
}
