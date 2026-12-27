import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (
      !session ||
      !(session as any).user ||
      (session as any).user.role !== "ADMIN"
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const {
      status,
      scoreA,
      scoreB,
      winnerSlot,
      statusNote,
      dateLabel,
      timeLabel,
    } = body;

    const validStatus =
      status === "live" || status === "completed" ? status : "upcoming";
    const parsedScoreA =
      scoreA === null || scoreA === "" || scoreA === undefined
        ? null
        : Math.max(0, Number(scoreA));
    const parsedScoreB =
      scoreB === null || scoreB === "" || scoreB === undefined
        ? null
        : Math.max(0, Number(scoreB));

    const validWinner =
      validStatus === "completed" && (winnerSlot === "A" || winnerSlot === "B")
        ? winnerSlot
        : null;

    const updated = await prisma.footballMatch.update({
      where: { id },
      data: {
        status: validStatus,
        scoreA: Number.isNaN(parsedScoreA as number) ? null : parsedScoreA,
        scoreB: Number.isNaN(parsedScoreB as number) ? null : parsedScoreB,
        winnerSlot: validWinner,
        statusNote: statusNote ? String(statusNote).trim() : null,
        ...(dateLabel ? { dateLabel: String(dateLabel).trim() } : {}),
        ...(timeLabel ? { timeLabel: String(timeLabel).trim() } : {}),
      },
    });

    revalidatePath("/");
    revalidatePath("/football");
    revalidatePath("/events");

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating football match:", error);
    return NextResponse.json(
      { error: "Failed to update match result" },
      { status: 500 }
    );
  }
}
