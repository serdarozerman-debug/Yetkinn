import { NextRequest } from "next/server";
import { auth } from "../../../../auth";
import { prisma } from "@yetkinn/database";
import { z } from "zod";
import { apiSuccess, apiUnauthorized, apiValidationError, apiServerError } from "@/lib/utils/api";

const SendMessageSchema = z.object({
  receiverId: z.string().cuid(),
  content: z.string().min(1).max(2000),
});

// GET /api/messages — conversations list (grouped by contact)
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) return apiUnauthorized();

    const userId = session.user.id;

    // Get all distinct conversation partners
    const sent = await prisma.message.groupBy({
      by: ["receiverId"],
      where: { senderId: userId },
      _max: { createdAt: true },
    });

    const received = await prisma.message.groupBy({
      by: ["senderId"],
      where: { receiverId: userId },
      _max: { createdAt: true },
    });

    const partnerIds = new Set([
      ...sent.map((m) => m.receiverId),
      ...received.map((m) => m.senderId),
    ]);

    const partners = await prisma.user.findMany({
      where: { id: { in: Array.from(partnerIds) } },
      select: { id: true, firstName: true, lastName: true, avatarUrl: true, role: true },
    });

    // Get last message + unread count for each partner
    const conversations = await Promise.all(
      partners.map(async (partner) => {
        const lastMessage = await prisma.message.findFirst({
          where: {
            OR: [
              { senderId: userId, receiverId: partner.id },
              { senderId: partner.id, receiverId: userId },
            ],
          },
          orderBy: { createdAt: "desc" },
          select: { content: true, createdAt: true, senderId: true, readAt: true },
        });

        const unreadCount = await prisma.message.count({
          where: {
            senderId: partner.id,
            receiverId: userId,
            readAt: null,
          },
        });

        return {
          partner,
          lastMessage: lastMessage
            ? {
                content: lastMessage.content,
                createdAt: lastMessage.createdAt.toISOString(),
                isOwn: lastMessage.senderId === userId,
                read: !!lastMessage.readAt,
              }
            : null,
          unreadCount,
        };
      })
    );

    return apiSuccess(
      conversations.sort((a, b) =>
        (b.lastMessage?.createdAt ?? "") > (a.lastMessage?.createdAt ?? "") ? 1 : -1
      )
    );
  } catch (error) {
    return apiServerError(error);
  }
}

// POST /api/messages — send message
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return apiUnauthorized();

    const body = await req.json();
    const parsed = SendMessageSchema.safeParse(body);
    if (!parsed.success) return apiValidationError(parsed.error);

    const message = await prisma.message.create({
      data: {
        senderId: session.user.id,
        receiverId: parsed.data.receiverId,
        content: parsed.data.content,
      },
      select: {
        id: true,
        content: true,
        createdAt: true,
        sender: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
        receiver: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    return apiSuccess(message, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
