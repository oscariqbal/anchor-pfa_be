import { buildWallet } from "../factories/wallet.factory";
import { prisma } from "../../src/lib/prisma"

export default async function walletSeed(count: number) {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
      }
    })

    const userIds = users.map((user) => user.id);

    for (let i = 0; i < count; i++) {
      const wallet = buildWallet(userIds);

      await prisma.wallet.create({
        data: wallet
      });
    }
  } catch (error) {
    console.error(error)
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}