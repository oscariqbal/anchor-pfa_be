import { AppError } from "../../errors/app-error"
import { successResponse, errorResponse } from "../../response/response";
import { mapZodErrors } from "../../errors/validation-error";
import { Request, Response } from "express";
import { createSchema, updateSchema, paramsSchema, querySchema, summarySchema } from "./transaction.schema";
import * as transactionService from "./transaction.service"

// Create
export async function create(req: Request, res: Response) {
  const body = createSchema.safeParse(req.body);

  if (!body.success) {
    return res.status(400).json(
      errorResponse("Request validation failed", {field: mapZodErrors(body.error)})
    )
  }

  try {
    const response = await transactionService.create(body.data, req.user.id);

    return res.status(201).json(
      successResponse("Create transaction success", response)
    )
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(
        errorResponse("Create transaction failed", error.errors)
      )
    }

    return res.status(500).json(
      errorResponse("Internal server error", {})
    )
  }
}

// Update
export async function update(req: Request, res: Response) {
  const params = paramsSchema.safeParse(req.params)
  const body = updateSchema.safeParse(req.body);

  if (!params.success) {
    return res.status(422).json(
      errorResponse("Request validation failed", {field: mapZodErrors(params.error)})
    )
  }

  if (!body.success) {
    return res.status(422).json(
      errorResponse("Request validation failed", {field: mapZodErrors(body.error)})
    )
  }

  try {
    const response = await transactionService.update(body.data, params.data, req.user.id);

    return res.status(200).json(
      successResponse("Update transaction success", response)
    )
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(
        errorResponse("Update transaction failed", error.errors)
      )
    }

    return res.status(500).json(
      errorResponse("Internal server error", {})
    )
  }
}

// Delete
export async function remove(req: Request, res: Response) {
  const params = paramsSchema.safeParse(req.params)

  if (!params.success) {
    return res.status(422).json(
      errorResponse("Request validation failed", {field: mapZodErrors(params.error)})
    )
  }

  try {
    await transactionService.remove(params.data, req.user.id)

    return res.status(200).json(
      successResponse("Delete transaction success")
    )
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(
        errorResponse("Delete transaction failed", error.errors)
      )
    }

    return res.status(500).json(
      errorResponse("Internal server error", {})
    )
  }
}

// Get a transaction
export async function getTransaction(req: Request, res: Response) {
  const params = paramsSchema.safeParse(req.params)

  if (!params.success) {
    return res.status(422).json(
      errorResponse("Request validation failed", {field: mapZodErrors(params.error)})
    )
  }

  try {
    const response = await transactionService.getTransaction(params.data, req.user.id);

    return res.status(200).json(
      successResponse("Get transaction success", response)
    )
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(
        errorResponse("Get transaction failed", error.errors)
      )
    }

    return res.status(500).json(
      errorResponse("Internal server error", {})
    )
  }
}

// Get transactions
export async function getTransactions(req: Request, res: Response) {
  const query = querySchema.safeParse(req.query)

  if (!query.success) {
    return res.status(422).json(
      errorResponse("Request validation failed", {field: mapZodErrors(query.error)})
    )
  }

  try {
    const response = await transactionService.getTransactions(req.user.id, query.data)

    return res.status(200).json(
      successResponse("Get transactions success", response)
    )
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(
        errorResponse("Get transactions failed", error.errors)
      )
    }

    return res.status(500).json(
      errorResponse("Internal server error", {})
    )
  }
}

// Get summary
export async function getSummary(req: Request, res: Response) {
  const query = summarySchema.safeParse(req.query)

  if (!query.success) {
    return res.status(422).json(
      errorResponse("Request validation failed", {field: mapZodErrors(query.error)})
    )
  }

  try {
    const response = await transactionService.getSummary(query.data, req.user.id)

    return res.status(200).json(
      successResponse("Get transaction summary success", response)
    )
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(
        errorResponse("Get transaction summary failed", error.errors)
      )
    }

    return res.status(500).json(
      errorResponse("Internal server error", {})
    )
  }
}