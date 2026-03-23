import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Loader from "@/models/Loader";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");

    await dbConnect();

    // Fetch loaders, optionally filtering by category
    let loaders;
    if (category && category !== "All") {
      loaders = await Loader.find({ category });
    } else {
      loaders = await Loader.find({});
    }

    return NextResponse.json(loaders, { status: 200 });
  } catch (error: any) {
    console.error("Error fetching loaders:", error);
    return NextResponse.json(
      { message: "Server error while fetching loaders." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    // In a real app, you'd add middleware here to verify the JWT token
    const body = await req.json();
    const { name, html, css, category, tailwind, react, nextjs, svg } = body;

    if (!name || !html || !css || !category) {
      return NextResponse.json(
        { message: "Please enter all required fields (name, html, css, category)." },
        { status: 400 }
      );
    }

    await dbConnect();

    const newLoader = new Loader({
      name,
      html,
      css,
      category,
      tailwind,
      react,
      nextjs,
      svg
    });

    const savedLoader = await newLoader.save();

    return NextResponse.json(savedLoader, { status: 201 });
  } catch (error: any) {
    console.error("Error creating loader:", error);
    return NextResponse.json(
      { message: "Server error while creating loader." },
      { status: 500 }
    );
  }
}
