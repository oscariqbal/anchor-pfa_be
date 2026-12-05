import { prisma } from "../../lib/prisma";
import { AppError } from "../../errors/app-error"
import { CreateType, UpdateType, ParamsType, QueryType, SummaryType } from "./transaction.schema";
import { getWalletBalance } from "../../helpers/get-wallet-balance";
import { Prisma } from "@prisma/client";

// Create
export async function create(data: CreateType, userId: number) {
  const { type, amount, note, datetime, sourceWalletId, destinationWalletId } = data;

  const datetimeInDate = new Date(datetime)

  if (datetimeInDate > new Date()) {
    throw new AppError(422, {
      field: {
        datetime: ["Transaction datetime cannot be in the future"]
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
        datetime: datetimeInDate,
        sourceWalletId: null,
        destinationWalletId
      }
    })

    return newTransaction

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
        datetime: datetimeInDate,
        sourceWalletId,
        destinationWalletId: null
      }
    })

    return newTransaction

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
        general: ["Source wallet and destination wallet cannot be the same"],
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
        datetime: datetimeInDate,
        sourceWalletId,
        destinationWalletId
      }
    })

    return newTransaction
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
      datetime: true,
      sourceWalletId: true,
      destinationWalletId: true,
    }
  })

  if (!oldTransaction) {
    throw new AppError(404, {
      general: ["Transaction not found"]
    })
  }
  
  let datetimeInDate: Date | undefined

  if (data.datetime !== undefined) {
    datetimeInDate = new Date(data.datetime)

    if (datetimeInDate > new Date()) {
      throw new AppError(422, {
        field: {
          datetime: ["Transaction time cannot be in the future"]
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
        datetime: datetimeInDate,
        sourceWalletId: null,
        destinationWalletId
      }
    })

    return newTransaction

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
        datetime: datetimeInDate,
        sourceWalletId,
        destinationWalletId: null
      }
    })

    return newTransaction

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
        datetime: datetimeInDate,
        sourceWalletId,
        destinationWalletId
      }
    })

    return newTransaction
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
      datetime: true,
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

  return transaction
}

// Get transactions
export async function getTransactions(userId: number, query?: QueryType) {
  const page = query?.page ?? 1
  const limit = query?.limit ?? 20

  const skip = (page - 1) * limit
  
  const [transactions, total] = await Promise.all([ 
    prisma.transaction.findMany({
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
        datetime: true,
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
      orderBy: [
        { datetime: "desc" },
        { id: "desc" },
      ],
      skip,
      take: limit
    }),

    prisma.transaction.count({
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
    }),
  ])

  return {items: transactions, totalItems: total}
}

// Get summary
export async function getSummary(query: SummaryType, userId: number) {
  const timeFilter = {
    ...(query.from && {
      gte: query.from
    }),
    ...(query.to && {
      lt: query.to
    }),
  }

  const [totalIncomeResult, totalExpenseResult, incomeTrend, expenseTrend] = await Promise.all([
    prisma.transaction.aggregate({
      _sum: {
        amount: true,
      },
      where: {
        type: "INCOME",
        datetime: timeFilter,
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
        datetime: timeFilter,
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
        datetime: timeFilter,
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
        datetime: true,
      },
    }),
    prisma.transaction.findMany({
      where: {
        type: "EXPENSE",
        datetime: timeFilter,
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
        datetime: true,
      },
    }),
  ])

  const totalIncome = (totalIncomeResult._sum.amount ?? new Prisma.Decimal(0))
  const totalExpense = (totalExpenseResult._sum.amount ?? new Prisma.Decimal(0))
  const cashFlow = totalIncome.sub(totalExpense)

  return {
    totalIncome,
    totalExpense,
    cashFlow,
    incomeTrend,
    expenseTrend
  }
}