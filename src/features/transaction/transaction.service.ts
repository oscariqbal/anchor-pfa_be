import { prisma } from "../../lib/prisma";
import { AppError } from "../../errors/app-error"
import { fromZonedTime, toZonedTime } from "date-fns-tz";
import { format } from "date-fns";
import { CreateType, UpdateType, ParamsType, QueryType, GranularityType } from "./transaction.schema";
import { getWalletBalance } from "../../helpers/get-wallet-balance";
import { groupTrend } from "../../helpers/group-trend";
import { Prisma } from "@prisma/client";

// Create
export async function create(data: CreateType, userId: number) {
  const { type, amount, note, time, sourceWalletId, destinationWalletId } = data;

  const user = await prisma.user.findUnique({
    where: {
      id: userId
    },
    select: {
      timezone: true
    }
  })

  if (!user) {
    throw new AppError(404, {
      general: ["User not found"]
    })
  }
    
  const utcTime = fromZonedTime(
    time,
    user.timezone
  );

  if (utcTime > new Date()) {
    throw new AppError(422, {
      field: {
        time: ["Transaction time cannot be in the future"]
      }
    })
  }

  if (type === "INCOME") {

    if (destinationWalletId == null) {
      throw new AppError(422, {
        field: {
          destinationWalletId: ["Destination wallet is required"]
        }
      })
    }

    const destinationWallet = await prisma.wallet.findFirst({
      where: {
        userId,
        id: destinationWalletId,
      },
      select: {
        id: true
      }
    })

    if (!destinationWallet) {
      throw new AppError(404, {
        field: {
          destinationWalletId: ["Destination wallet not found"]
        }
      })
    }

    const newTransaction = await prisma.transaction.create({
      data: {
        type,
        amount,
        note,
        time: utcTime,
        sourceWalletId: null,
        destinationWalletId
      }
    })

    const localTime = toZonedTime(
      newTransaction.time,
      user.timezone
    );

    return {
      ...newTransaction,
      time: format(localTime, "yyyy-MM-dd'T'HH:mm")
    }

  } else if (type === "EXPENSE") {

    if (sourceWalletId == null) {
      throw new AppError(422, {
        field: {
          sourceWalletId: ["Source wallet is required"]
        }
      })
    }

    const sourceWallet = await prisma.wallet.findFirst({
      where: {
        userId,
        id: sourceWalletId
      },
      select: {
        id: true
      }
    })

    if (!sourceWallet) {
      throw new AppError(404, {
        field: {
          sourceWalletId: ["Source wallet not found"]
        }
      })
    }

    const sourceWalletBalance = await getWalletBalance(sourceWalletId)

    if (sourceWalletBalance.lessThan(amount)) {
      throw new AppError(422, {
        general: ["Insufficient wallet balance"]
      })
    }

    const newTransaction = await prisma.transaction.create({
      data: {
        type,
        amount,
        note,
        time: utcTime,
        sourceWalletId,
        destinationWalletId: null
      }
    })

    const localTime = toZonedTime(
      newTransaction.time,
      user.timezone
    );

    return {
      ...newTransaction,
      time: format(localTime, "yyyy-MM-dd'T'HH:mm")
    }

  } else if (type === "TRANSFER") {

    if (sourceWalletId == null) {
      throw new AppError(422, {
        field: {
          sourceWalletId: ["Source wallet is required"]
        }
      })
    }

    if (destinationWalletId == null) {
      throw new AppError(422, {
        field: {
          destinationWalletId: ["Destination wallet is required"]
        }
      })
    }

    if (sourceWalletId === destinationWalletId) {
      throw new AppError(409, {
        field: {
          sourceWalletId: ["Source wallet and destination wallet cannot be the same"],
          destinationWalletId: ["Source wallet and destination wallet cannot be the same"]
        }
      })
    }

    const [sourceWallet, destinationWallet] = await Promise.all([
      prisma.wallet.findFirst({
        where: {
          userId,
          id: sourceWalletId
        },
        select: {
          id: true
        }
      }),
      prisma.wallet.findFirst({
        where: {
          userId,
          id: destinationWalletId
        },
        select: {
          id: true
        }
      })
    ])

    if (!sourceWallet) {
      throw new AppError(404, {
        field: {
          sourceWalletId: ["Source wallet not found"]
        }
      })
    }

    if (!destinationWallet) {
      throw new AppError(404, {
        field: {
          destinationWalletId: ["Destination wallet not found"]
        }
      })
    }

    const sourceWalletBalance = await getWalletBalance(sourceWalletId)
      
    if (sourceWalletBalance.lessThan(amount)) {
      throw new AppError(422, {
        general: ["Insufficient wallet balance"]
      })
    }

    const newTransaction = await prisma.transaction.create({
      data: {
        type,
        amount,
        note,
        time: utcTime,
        sourceWalletId,
        destinationWalletId
      }
    })

    const localTime = toZonedTime(
      newTransaction.time,
      user.timezone
    );

    return {
      ...newTransaction,
      time: format(localTime, "yyyy-MM-dd'T'HH:mm")
    }
  }
}

// Update
export async function update(data: UpdateType, {id}: ParamsType, userId: number) {
  if (Object.keys(data).length === 0) {
    throw new AppError(422, {
      general: ["At least one field is required"]
    })
  }

  const oldTransaction = await prisma.transaction.findFirst({
    where: {
      id,
      OR: [
        {
          sourceWallet: {
            userId
          }
        },
        {
          destinationWallet: {
            userId
          }
        }
      ]
    },
    select: {
      id: true,
      type: true,
      amount: true,
      note: true,
      time: true,
      sourceWalletId: true,
      destinationWalletId: true,
    }
  })

  if (!oldTransaction) {
    throw new AppError(404, {
      general: ["Transaction not found"]
    })
  }

  const user = await prisma.user.findUnique({
    where: {
      id: userId
    },
    select: {
      timezone: true
    }
  })

  if (!user) {
    throw new AppError(404, {
      general: ["User not found"]
    })
  }
  
  let utcTime: Date | undefined

  if (data.time !== undefined) {
    utcTime = fromZonedTime(
      data.time,
      user.timezone
    );

    if (utcTime > new Date()) {
      throw new AppError(422, {
        field: {
          time: ["Transaction time cannot be in the future"]
        }
      })
    }
  }

  const effectiveData = {
    type: data.type ?? oldTransaction.type,
    amount: data.amount ?? oldTransaction.amount,
    sourceWalletId: data.sourceWalletId ?? oldTransaction.sourceWalletId,
    destinationWalletId: data.destinationWalletId ?? oldTransaction.destinationWalletId,
  }
  
  const { type, amount, sourceWalletId, destinationWalletId } = effectiveData
  
  if (type === "INCOME") {

    if (destinationWalletId == null) {
      throw new AppError(422, {
        field: {
          destinationWalletId: ["Destination wallet is required"]
        }
      })
    }

    const destinationWallet = await prisma.wallet.findFirst({
      where: {
        userId,
        id: destinationWalletId,
      },
      select: {
        id: true
      }
    })

    if (!destinationWallet) {
      throw new AppError(404, {
        field: {
          destinationWalletId: ["Destination wallet not found"]
        }
      })
    }

    const newTransaction = await prisma.transaction.update({
      where: {
        id,
      },
      data: {
        type,
        amount,
        note: data.note,
        time: utcTime,
        sourceWalletId: null,
        destinationWalletId
      }
    })

    const localTime = toZonedTime(
      newTransaction.time,
      user.timezone
    );

    return {
      ...newTransaction,
      time: format(localTime, "yyyy-MM-dd'T'HH:mm")
    }

  } else if (type === "EXPENSE") {

    if (sourceWalletId == null) {
      throw new AppError(422, {
        field: {
          sourceWalletId: ["Source wallet is required"]
        }
      })
    }

    const sourceWallet = await prisma.wallet.findFirst({
      where: {
        userId,
        id: sourceWalletId
      },
      select: {
        id: true
      }
    })

    if (!sourceWallet) {
      throw new AppError(404, {
        field: {
          sourceWalletId: ["Source wallet not found"]
        }
      })
    }

    const sourceWalletBalance = await getWalletBalance(sourceWalletId, id)

    if (sourceWalletBalance.lessThan(amount)) {
      throw new AppError(422, {
        general: ["Insufficient wallet balance"]
      })
    }

    const newTransaction = await prisma.transaction.update({
      where: {
        id,
      },
      data: {
        type,
        amount,
        note: data.note,
        time: utcTime,
        sourceWalletId,
        destinationWalletId: null
      }
    })

    const localTime = toZonedTime(
      newTransaction.time,
      user.timezone
    );

    return {
      ...newTransaction,
      time: format(localTime, "yyyy-MM-dd'T'HH:mm")
    }

  } else if (type === "TRANSFER") {

    if (sourceWalletId == null) {
      throw new AppError(422, {
        field: {
          sourceWalletId: ["Source wallet is required"]
        }
      })
    }

    if (destinationWalletId == null) {
      throw new AppError(422, {
        field: {
          destinationWalletId: ["Destination wallet is required"]
        }
      })
    }

    if (sourceWalletId === destinationWalletId) {
      throw new AppError(409, {
        field: {
          sourceWalletId: ["Source wallet and destination wallet cannot be the same"],
          destinationWalletId: ["Source wallet and destination wallet cannot be the same"]
        }
      })
    }

    const [sourceWallet, destinationWallet] = await Promise.all([
      prisma.wallet.findFirst({
        where: {
          userId,
          id: sourceWalletId
        },
        select: {
          id: true
        }
      }),
      prisma.wallet.findFirst({
        where: {
          userId,
          id: destinationWalletId
        },
        select: {
          id: true
        }
      })
    ])

    if (!sourceWallet) {
      throw new AppError(404, {
        field: {
          sourceWallet: ["Source wallet not found"]
        }
      })
    }

    if (!destinationWallet) {
      throw new AppError(404, {
        field: {
          destinationWalletId: ["Destination wallet not found"]
        }
      })
    }

    const sourceWalletBalance = await getWalletBalance(sourceWalletId, id)
      
    if (sourceWalletBalance.lessThan(amount)) {
      throw new AppError(422, {
        general: ["Insufficient wallet balance"]
      })
    }

    const newTransaction = await prisma.transaction.update({
      where: {
        id
      },
      data: {
        type,
        amount,
        note: data.note,
        time: utcTime,
        sourceWalletId,
        destinationWalletId
      }
    })

    const localTime = toZonedTime(
      newTransaction.time,
      user.timezone
    );

    return {
      ...newTransaction,
      time: format(localTime, "yyyy-MM-dd'T'HH:mm")
    }
  }
}

// Delete
export async function remove({id}: ParamsType, userId: number) {
  const transaction = await prisma.transaction.findFirst({
    where: {
      id,
      OR: [
        {
          sourceWallet: {
            userId
          }
        },
        {
          destinationWallet: {
            userId
          }
        }
      ]
    },
    select: {
      id: true
    }
  })

  if (!transaction) {
    throw new AppError(404, {
      general: ["Transaction not found"]
    })
  }

  await prisma.transaction.delete({
    where: {
      id,
    }
  })
}

// Get a transaction
export async function getTransaction({id}: ParamsType, userId: number) {
  const transaction = await prisma.transaction.findUnique({
    where: {
      id,
      OR: [
        {
          sourceWallet: {
            userId
          }
        },
        {
          destinationWallet: {
            userId
          }
        }
      ]
    },
    select: {
      id: true,
      type: true,
      amount: true,
      note: true,
      time: true,
      sourceWallet: {
        select: {
          id: true,
          name: true,
        }
      },
      destinationWallet: {
        select: {
          id: true,
          name: true,
        }
      }
    },
  });

  if (!transaction) {
    throw new AppError(404, {
      general: ["Transaction not found"]
    });
  }

  const user = await prisma.user.findUnique({
    where: {
      id: userId
    },
    select: {
      timezone: true
    }
  })

  if (!user) {
    throw new AppError(404, {
      general: ["User not found"]
    })
  }

  const localTime = toZonedTime(
    transaction.time,
    user.timezone
  )

  return {
    ...transaction,
    time: format(localTime, "yyyy-MM-dd'T'HH:mm")
  }
}

// Get transactions
export async function getTransactions(userId: number) {
  const transactions = await prisma.transaction.findMany({
    where: {
      OR: [
        {
          sourceWallet: {
            userId
          }
        },
        {
          destinationWallet: {
            userId
          }
        },
      ]
    },
    select: {
      id: true,
      type: true,
      amount: true,
      note: true,
      time: true,
      sourceWallet: {
        select: {
          id: true,
          name: true,
        }
      },
      destinationWallet: {
        select: {
          id: true,
          name: true,
        }
      }
    },
  })

  const user = await prisma.user.findUnique({
    where: {
      id: userId
    },
    select: {
      timezone: true
    }
  })

  if (!user) {
    throw new AppError(404, {
      general: ["User not found"]
    })
  }

  const localTransactions = transactions.map((transaction) => ({
    ...transaction,
    time: format(toZonedTime(transaction.time, user.timezone), "yyyy-MM-dd'T'HH:mm")
  }))

  return localTransactions
}

// Get summary
export async function getSummary(query: QueryType, userId: number) {
  if (Object.keys(query).length === 0) {
    throw new AppError(422, {
      general: ["At least one query is required"]
    })
  }

  const user = await prisma.user.findUnique({
    where: {
      id: userId
    },
    select: {
      timezone: true
    }
  })

  if (!user) {
    throw new AppError(404, {
      general: ["User not found"]
    })
  }

  const timeFilter = {
    ...(query.from && {
      gte: fromZonedTime(query.from, user.timezone)
    }),
    ...(query.to && {
      lte: fromZonedTime(query.to, user.timezone)
    }),
  }

  const [totalIncomeResult, totalExpenseResult, incomeTrendResult, expenseTrendResult] = await Promise.all([
    prisma.transaction.aggregate({
      _sum: {
        amount: true,
      },
      where: {
        type: "INCOME",
        time: timeFilter,
        OR: [
          {
            sourceWallet: {
              userId
            }
          },
          {
            destinationWallet: {
              userId
            }
          },
        ]
      },
    }),
    prisma.transaction.aggregate({
      _sum: {
        amount: true,
      },
      where: {
        type: "EXPENSE",
        time: timeFilter,
        OR: [
          {
            sourceWallet: {
              userId
            }
          },
          {
            destinationWallet: {
              userId
            }
          },
        ]
      },
    }),
    prisma.transaction.findMany({
      where: {
        type: "INCOME",
        time: timeFilter,
        OR: [
          {
            sourceWallet: {
              userId
            }
          },
          {
            destinationWallet: {
              userId
            }
          },
        ]
      },
      select: {
        amount: true,
        time: true,
      },
    }),
    prisma.transaction.findMany({
      where: {
        type: "EXPENSE",
        time: timeFilter,
        OR: [
          {
            sourceWallet: {
              userId
            }
          },
          {
            destinationWallet: {
              userId
            }
          },
        ]
      },
      select: {
        amount: true,
        time: true,
      },
    }),
  ])

  const totalIncome = (totalIncomeResult._sum.amount ?? new Prisma.Decimal(0))
  const totalExpense = (totalExpenseResult._sum.amount ?? new Prisma.Decimal(0))
  const cashFlow = totalIncome.sub(totalExpense)


  const localIncomeTrendResult = incomeTrendResult.map((item) => ({
    ...item,
    time: format(toZonedTime(item.time, user.timezone), "yyyy-MM-dd'T'HH:mm")
  }))

  const localExpenseTrendResult = expenseTrendResult.map((item) => ({
    ...item,
    time: format(toZonedTime(item.time, user.timezone), "yyyy-MM-dd'T'HH:mm")
  }))

  const incomeTrend = groupTrend(localIncomeTrendResult, query.granularity ?? "day")
  const expenseTrend = groupTrend(localExpenseTrendResult, query.granularity ?? "day")

  return {
    totalIncome,
    totalExpense,
    cashFlow,
    incomeTrend,
    expenseTrend
  }
}