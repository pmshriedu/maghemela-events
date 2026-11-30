import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { jsonWithCors, handleOptions } from "@/lib/cors";

export async function OPTIONS() {
  return handleOptions();
}

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return jsonWithCors(
        { success: false, error: "Email and password are required" },
        { status: 400 }
      );
    }

    const cleanEmail = email.toLowerCase().trim();
    const user = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (!user || !user.password) {
      return jsonWithCors(
        { success: false, error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return jsonWithCors(
        { success: false, error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Lookup any visitor profile metadata for this email
    const visitor = await prisma.visitor.findFirst({
      where: { email: cleanEmail },
      orderBy: { createdAt: "desc" },
    });

    const token = Buffer.from(
      JSON.stringify({
        userId: user.id,
        email: user.email,
        role: user.role,
        exp: Date.now() + 1000 * 60 * 60 * 24 * 30, // 30 days
      })
    ).toString("base64");

    return jsonWithCors({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: visitor?.name || user.email.split("@")[0],
        phone: visitor?.phone || "",
        location: visitor?.location || "Sikkim, India",
        role: user.role,
      },
      token,
    });
  } catch (error: any) {
    console.error("Mobile login error:", error);
    return jsonWithCors(
      { success: false, error: error.message || "Login failed" },
      { status: 500 }
    );
  }
}

