import { type NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { comparePassword, generateToken, getClientIP } from "@/lib/auth";
import type { Admin } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username and password are required" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("linkStorage");
    const adminsCollection = db.collection<Admin>("admin");

    // Find admin by username
    const admin = await adminsCollection.findOne({ username });
    if (!admin) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Verify password
    const isValidPassword = await comparePassword(password, admin.password);
    if (!isValidPassword) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Update last login info
    const clientIP = getClientIP(request);
    await adminsCollection.updateOne(
      { _id: admin._id },
      {
        $set: {
          lastLoginTimestamp: new Date(),
          currentLoginLocation: clientIP,
        },
      }
    );

    // Generate JWT token
    const token = await generateToken({
      adminId: admin._id!.toString(),
      username: admin.username,
    });

    // Set HTTP-only cookie
    const response = NextResponse.json({
      success: true,
      admin: {
        id: admin._id,
        username: admin.username,
        avatarPicture: admin.avatarPicture,
      },
    });

    response.cookies.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 6 * 60 * 60, // 6 hours
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
