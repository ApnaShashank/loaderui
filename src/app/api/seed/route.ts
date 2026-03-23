import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Loader from "@/models/Loader";
import { loadersData } from "@/lib/loadersData";

export async function GET(request: Request) {
  try {
    await dbConnect();
    
    const { searchParams } = new URL(request.url);
    const force = searchParams.get('force');

    if (force === 'true') {
      await Loader.deleteMany({});
    } else {
      // Check if db is already seeded
      const existingCount = await Loader.countDocuments();
      if (existingCount > 0) {
        return NextResponse.json({ message: "Database already seeded", count: existingCount });
      }
    }

    // Insert loaders
    const inserted = await Loader.insertMany(loadersData);

    return NextResponse.json({ message: "Seed successful", inserted: inserted.length }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
