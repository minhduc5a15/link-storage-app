import { type NextRequest, NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"
import type { Collection } from "@/lib/types"

export async function GET() {
  try {
    const client = await clientPromise
    const db = client.db("linkStorage")

    // Get collections with link counts
    const collections = await db
      .collection<Collection>("collections")
      .aggregate([
        {
          $lookup: {
            from: "links",
            localField: "_id",
            foreignField: "collectionId",
            as: "links",
          },
        },
        {
          $addFields: {
            linkCount: { $size: "$links" },
          },
        },
        {
          $project: {
            links: 0,
          },
        },
        {
          $sort: { createdAt: -1 },
        },
      ])
      .toArray()

    return NextResponse.json(collections)
  } catch (error) {
    console.error("Error fetching collections:", error)
    return NextResponse.json({ error: "Failed to fetch collections" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, description, color, icon } = body

    if (!name) {
      return NextResponse.json({ error: "Collection name is required" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("linkStorage")

    const newCollection: Omit<Collection, "_id"> = {
      name,
      description,
      color: color || "#708090",
      icon: icon || "folder",
      isPublic: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection<Collection>("collections").insertOne(newCollection)

    return NextResponse.json(
      {
        _id: result.insertedId,
        ...newCollection,
        linkCount: 0,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Error creating collection:", error)
    return NextResponse.json({ error: "Failed to create collection" }, { status: 500 })
  }
}
