import { type NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import type { Link } from "@/lib/types";
import { getOrCreateDefaultCollection } from "@/lib/default-collection";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const collectionId = searchParams.get("collectionId");

    const client = await clientPromise;
    const db = client.db("linkStorage");

    let query = {};
    if (collectionId && collectionId !== "all") {
      if (collectionId === "uncategorized") {
        query = { collectionId: { $exists: false } };
      } else {
        query = { collectionId: new ObjectId(collectionId) };
      }
    }

    const links = await db
      .collection<Link>("links")
      .find(query)
      .sort({ isPinned: -1, createdAt: -1 }) // Sort pinned links first
      .toArray();
    console.log("Fetched links:", links);
    return NextResponse.json(links);
  } catch (error) {
    console.error("Error fetching links:", error);
    return NextResponse.json(
      { error: "Failed to fetch links" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url, title, description, favicon, image, tags, collectionId } =
      body;

    if (!url || !title) {
      return NextResponse.json(
        { error: "URL and title are required" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("linkStorage");

    let finalCollectionId: ObjectId | undefined;

    if (collectionId && collectionId.trim() !== "") {
      try {
        finalCollectionId = new ObjectId(collectionId);
      } catch (error) {
        console.error("Invalid collectionId format:", collectionId);
        // If invalid ObjectId, use default collection
        finalCollectionId = await getOrCreateDefaultCollection();
      }
    } else {
      // If no collection specified, use default collection
      finalCollectionId = await getOrCreateDefaultCollection();
    }

    const newLink: Omit<Link, "_id"> = {
      url,
      title,
      description,
      favicon,
      image,
      tags: tags || [],
      collectionId: finalCollectionId,
      isPinned: false,
      clickCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection<Link>("links").insertOne(newLink);

    return NextResponse.json(
      {
        _id: result.insertedId,
        ...newLink,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating link:", error);
    return NextResponse.json(
      { error: "Failed to create link" },
      { status: 500 }
    );
  }
}
