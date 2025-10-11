import { type NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import type { Admin } from "@/lib/types";
import { ObjectId } from "mongodb";

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    console.log("[auth/api/me] Token received:", token);

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db("linkStorage");
    const adminsCollection = db.collection<Admin>("admin");

    const admin = await adminsCollection.findOne(
      { _id: new ObjectId(payload.adminId) },
      { projection: { password: 0 } } // Exclude password from response
    );

    if (!admin) {
      return NextResponse.json({ error: "Admin not found" }, { status: 404 });
    }

    return NextResponse.json({
      admin: {
        id: admin._id,
        username: admin.username,
        avatarPicture: admin.avatarPicture,
        lastLoginTimestamp: admin.lastLoginTimestamp,
        currentLoginLocation: admin.currentLoginLocation,
      },
    });
  } catch (error) {
    console.error("Auth check error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
