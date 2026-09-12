import { faker } from "@faker-js/faker";
import { TransactionType } from "@prisma/client";

export function buildTransaction(
  {
    type, 
    sourceWalletId, 
    destinationWalletId, 
    amount, 
    datetime
  } : {
    type: TransactionType, 
    sourceWalletId: number | null, 
    destinationWalletId: number | null, 
    amount: string, 
    datetime: Date
  }
) {
  const note= faker.lorem.sentence({ min: 1, max: 8 })

  switch (type) {
    case "INCOME":
      return {
        type,
        amount,
        note,
        datetime,
        destinationWalletId,
      }

    case "EXPENSE":
      return {
        type,
        amount,
        note,
        datetime,
        sourceWalletId,
      }

    case "TRANSFER":
      return {
        type,
        amount,
        note,
        datetime,
        sourceWalletId: sourceWalletId,
        destinationWalletId: destinationWalletId,
      }
  }
}