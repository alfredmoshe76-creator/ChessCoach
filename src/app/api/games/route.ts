import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { games } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { coachId, coachName, playerColor, result, moves } = body;

    const savedGame = await db
      .insert(games)
      .values({
        coachId,
        coachName,
        playerColor,
        result: result || "ongoing",
        moves: moves || [],
      })
      .returning();

    return NextResponse.json({ success: true, game: savedGame[0] });
  } catch (error) {
    console.error("Error saving game:", error);
    return NextResponse.json({ error: "Failed to save game" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const allGames = await db
      .select()
      .from(games)
      .orderBy(games.createdAt);

    return NextResponse.json({ games: allGames });
  } catch (error) {
    console.error("Error fetching games:", error);
    return NextResponse.json({ error: "Failed to fetch games" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, result, moves } = body;

    if (!id) {
      return NextResponse.json({ error: "Game ID is required" }, { status: 400 });
    }

    const updatedGame = await db
      .update(games)
      .set({
        ...(result !== undefined && { result }),
        ...(moves !== undefined && { moves }),
        updatedAt: new Date(),
      })
      .where(eq(games.id, parseInt(id)))
      .returning();

    if (updatedGame.length === 0) {
      return NextResponse.json({ error: "Game not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, game: updatedGame[0] });
  } catch (error) {
    console.error("Error updating game:", error);
    return NextResponse.json({ error: "Failed to update game" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Game ID is required" }, { status: 400 });
    }

    await db.delete(games).where(eq(games.id, parseInt(id)));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting game:", error);
    return NextResponse.json({ error: "Failed to delete game" }, { status: 500 });
  }
}
