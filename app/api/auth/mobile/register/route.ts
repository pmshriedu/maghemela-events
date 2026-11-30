import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";
import { jsonWithCors, handleOptions } from "@/lib/cors";

export async function OPTIONS() {
  return handleOptions();
}

export async function POST(request: NextRequest) {
  try {
    const { name, email, password, phone, location } = await request.json();

    if (!email || !password) {
      return jsonWithCors(
        { success: false, error: "Email and password are required" },
        { status: 400 }
      );
    }

    const cleanEmail = email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (existing) {
      return jsonWithCors(
        { success: false, error: "An account with this email already exists. Please log in." },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = randomUUID();

    const user = await prisma.user.create({
      data: {
        id: userId,
        email: cleanEmail,
        password: hashedPassword,
        role: "ADMIN", // uses enum Role { ADMIN } from prisma schema
      },
    });

    // Also register into Visitor table so visitor statistics stay synchronized
    try {
      await prisma.visitor.create({
        data: {
          id: randomUUID(),
          name: name || cleanEmail.split("@")[0],
          email: cleanEmail,
          phone: phone || "Mobile App User",
          location: location || "Jorethang, Sikkim",
          purpose: "Festival Discovery & AI Guide",
          source: "Maghe Mobile App",
          isAnonymous: false,
          timestamp: new Date(),
        },
      });
    } catch (e) {
      console.warn("Visitor record creation warning:", e);
    }

    const token = Buffer.from(
      JSON.stringify({
        userId: user.id,
        email: user.email,
        role: user.role,
        exp: Date.now() + 1000 * 60 * 60 * 24 * 30,
      })
    ).toString("base64");

    return jsonWithCors({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: name || cleanEmail.split("@")[0],
        phone: phone || "",
        location: location || "Sikkim, India",
        role: user.role,
      },
      token,
    });
  } catch (error: any) {
    console.error("Mobile register error:", error);
    return jsonWithCors(
      { success: false, error: error.message || "Registration failed" },
      { status: 500 }
    );
  }
}

