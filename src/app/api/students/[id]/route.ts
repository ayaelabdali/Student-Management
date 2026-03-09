import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const student = await prisma.student.findUnique({
      where: { id: parseInt(id) },
    });

    if (!student) {
      return NextResponse.json(
        { error: "Student not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(student);
  } catch (error) {
    console.error("Failed to fetch student:", error);
    return NextResponse.json(
      { error: "Failed to fetch student" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const body = await request.json();
    const { name, email, phone, course, enrollmentDate, status } = body;

    if (!name || !email || !course || !enrollmentDate) {
      return NextResponse.json(
        { error: "Name, email, course, and enrollment date are required" },
        { status: 400 }
      );
    }

    const existing = await prisma.student.findFirst({
      where: { email, NOT: { id: parseInt(id) } },
    });
    if (existing) {
      return NextResponse.json(
        { error: "Another student with this email already exists" },
        { status: 409 }
      );
    }

    const student = await prisma.student.update({
      where: { id: parseInt(id) },
      data: {
        name,
        email,
        phone: phone || null,
        course,
        enrollmentDate: new Date(enrollmentDate),
        status,
      },
    });

    return NextResponse.json(student);
  } catch (error) {
    console.error("Failed to update student:", error);
    return NextResponse.json(
      { error: "Failed to update student" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    await prisma.student.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({ message: "Student deleted successfully" });
  } catch (error) {
    console.error("Failed to delete student:", error);
    return NextResponse.json(
      { error: "Failed to delete student" },
      { status: 500 }
    );
  }
}
