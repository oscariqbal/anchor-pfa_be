import { faker } from "@faker-js/faker";
import { WalletType } from "@prisma/client";

export function buildWallet(userIds: number[]) {
  return {
    userId: faker.helpers.arrayElement(userIds),
    type: faker.helpers.arrayElement(Object.values(WalletType)),
    name: faker.word.noun({ length: { min: 1, max: 20 }}),
    description: faker.datatype.boolean() ? faker.lorem.sentence({ min: 1, max: 8 }) : undefined
  };
}