import bcrypt from "bcryptjs"
import { buildUser } from "../factories/user.factory";
import { prisma } from "../../src/lib/prisma"

export default async function userSeed(count: number) {
  try {
    for (let i = 0; i < count; i++) {
      const user = buildUser();

      await prisma.user.create({
        data: {
          ...user, 
          password: await bcrypt.hash(user.password, 10)
        }
      });
    }
  } catch (error) {
    console.error(error)
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}