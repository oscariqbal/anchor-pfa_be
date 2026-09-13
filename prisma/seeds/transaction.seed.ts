import { buildTransaction } from "../factories/transaction.factory";
import { faker } from "@faker-js/faker";
import { prisma } from "../../src/lib/prisma"
import { getWalletBalance } from "../../src/helpers/get-wallet-balance"
import { TransactionType } from "@prisma/client";

export default async function transactionSeed(count: number) {
  try {
    let destinationWalletId: number | null
    let amount: string

    const wallets = await prisma.wallet.findMany({
      select: {
        id: true,
        userId: true,
      }
    })

    const endDate = new Date()
    const startDate = new Date(endDate)
    
    startDate.setFullYear(startDate.getFullYear() - 2)

    const datetimes = Array.from({ length: count }, () =>
      faker.date.between({
        from: startDate,
        to: endDate
      })
    )

    datetimes.sort((a, b) => a.getTime() - b.getTime())

    const walletIds = wallets.map((wallet) => wallet.id)

    for (const datetime of datetimes) {

      const walletsWithBalance = await Promise.all(
        wallets.map(async (wallet) => {
          const balance = (await getWalletBalance(wallet.id)).toNumber()

          return {...wallet, balance}
        })
      )
      
      let type = faker.helpers.arrayElement(Object.values(TransactionType))

      // can create expense or transfer?
      const hasBalance = walletsWithBalance.some((wallet) => wallet.balance > 0)

      if (!hasBalance) {
        type = "INCOME"
      }

      let sourceWalletId: number | null = null
      let sourceWallet: typeof walletsWithBalance[number] | undefined
      let userWallets: typeof wallets = []

      if (type !== "INCOME") {
        const eligibleSourceWallets = walletsWithBalance.filter((walletWithBalance) => walletWithBalance.balance > 0)

        sourceWalletId = faker.helpers.arrayElement(eligibleSourceWallets.map((walletBalance) => walletBalance.id))
        sourceWallet = walletsWithBalance.find((walletBalance) => walletBalance.id === sourceWalletId)

        if (type === "TRANSFER") {
          userWallets = wallets.filter((wallet) => wallet.userId === sourceWallet?.userId)

          if (userWallets.length === 1) {
            type = faker.helpers.arrayElement(["INCOME", "EXPENSE"])
          }
        }
      }

      switch (type) {
        case "INCOME":
          sourceWalletId = null
          destinationWalletId = faker.helpers.arrayElement(walletIds)
          amount = faker.finance.amount({ min: 1, max: 100000000, dec: 0})
          break
        case "EXPENSE":
          destinationWalletId = null
          amount = faker.finance.amount({ min: 1, max: sourceWallet?.balance, dec: 0})
          break
        case "TRANSFER":
          const eligibleDestinationWalletIds = userWallets.map((wallet) => wallet.id)
          
          destinationWalletId = faker.helpers.arrayElement(eligibleDestinationWalletIds.filter((id) => id !== sourceWalletId))
          amount = faker.finance.amount({ min: 1, max: sourceWallet?.balance, dec: 0})
      }

      const transaction = buildTransaction({type, sourceWalletId, destinationWalletId, amount, datetime})

      await prisma.transaction.create({
        data: transaction
      });
    }
  } catch (error) {
    console.error(error)
    process.exitCode = 1
  } finally {
    await prisma.$disconnect()
  }
}