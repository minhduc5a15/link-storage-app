import clientPromise from "./mongodb"
import type { Collection } from "./types"
import type { ObjectId } from "mongodb"

export async function getOrCreateDefaultCollection(): Promise<ObjectId> {
  const client = await clientPromise
  const db = client.db("linkStorage")
  const collectionsCollection = db.collection<Collection>("collections")

  // Check if default collection exists
  const defaultCollection = await collectionsCollection.findOne({ name: "Default" })

  if (!defaultCollection) {
    // Create default collection
    const newDefaultCollection: Omit<Collection, "_id"> = {
      name: "Default",
      description: "Default collection for uncategorized links",
      color: "#708090",
      icon: "folder",
      isPublic: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await collectionsCollection.insertOne(newDefaultCollection)
    return result.insertedId
  }

  return defaultCollection._id!
}
