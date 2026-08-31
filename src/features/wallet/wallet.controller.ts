import { AppError } from "../../errors/app-error"
import { successResponse, errorResponse } from "../../response/response";
import { mapZodErrors } from "../../errors/validation-error";
import { Request, Response } from "express";
import { createSchema, paramsSchema, updateSchema } from "./wallet.schema";
import * as walletService from "./wallet.service"

// Create
export async function create(req: Request, res: Response) {
  const body = createSchema.safeParse(req.body);

  if (!body.success) {
    return res.status(422).json(
      errorResponse("Request validation failed", {field: mapZodErrors(body.error)})
    )
  }

  try {
    const response = await walletService.create(body.data, req.user.id);

    return res.status(201).json(
      successResponse("Create wallet success", response)
    )
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(
        errorResponse("Create wallet failed", error.errors)
      )
    }

    return res.status(500).json(
      errorResponse("Internal server error")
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
    const response = await walletService.update(body.data, params.data.id, req.user.id);

    return res.status(200).json(
      successResponse("Update wallet success", response)
    )
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(
        errorResponse("Update wallet failed", error.errors)
      )
    }

    return res.status(500).json(
      errorResponse("Internal server error")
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
    await walletService.remove(params.data.id, req.user.id)

    return res.status(200).json(
      successResponse("Delete wallet success")
    )
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(
        errorResponse("Delete wallet failed", error.errors)
      )
    }

    return res.status(500).json(
      errorResponse("Internal server error")
    )
  }
}

// View a wallet
export async function getWallet(req: Request, res: Response) {
  const params = paramsSchema.safeParse(req.params)

  if (!params.success) {
    return res.status(422).json(
      errorResponse("Request validation failed", {field: mapZodErrors(params.error)})
    )
  }

  try {
    const response = await walletService.getWallet(params.data.id, req.user.id);

    return res.status(200).json(
      successResponse("Get wallet data success", response)
    )
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(
        errorResponse("Get wallet data failed", error.errors)
      )
    }

    return res.status(500).json(
      errorResponse("Internal server error")
    )
  }
}

// View wallets
export async function getWallets(req: Request, res: Response) {
  try {
    const response = await walletService.getWallets(req.user.id)

    return res.status(200).json(
      successResponse("Get wallets data success", response)
    )
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(
        errorResponse("Get wallets data failed", error.errors)
      )
    }

    return res.status(500).json(
      errorResponse("Internal server error")
    )
  }
}