import { Request, Response } from 'express';

import { prisma } from '../../common/database/prisma.js';
import { AppResponse } from '../../common/Response/app-response.js';
import { ICreateUserRequest } from './user.interfce.js';
import { UserRepository } from './user.repository.js';
import { UserService } from './user.service.js';

export class UserController {
  constructor(private readonly service: UserService) {}

  create = async (req: Request, res: Response) => {
    const request = req.body as ICreateUserRequest;

    const user = await this.service.create(request);

    return res.status(201).json(AppResponse.success(201, user));
  };

  findById = async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const user = await this.service.getUserById(id);
    return res.status(200).json(AppResponse.success(200, user));
  };

  findByEmail = async (req: Request, res: Response) => {
    const email = req.body.email as string;
    const user = await this.service.getUserByEmail(email);
    return res.status(200).json(AppResponse.success(200, user));
  };

  list = async (req: Request, res: Response) => {
    const users = await this.service.getUserList();
    return res.status(200).json(AppResponse.success(200, users));
  };

  generatePI = async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const user = await this.service.generatePublicIdentifier(id);
    return res.status(200).json(AppResponse.success(200, user));
  };

  getUserByPI = async (req: Request, res: Response) => {
    const publicIdentifier = req.body.publicIdentifier as string;
    const user = await this.service.getUserByPublicIdentifier(publicIdentifier);
    return res.status(200).json(AppResponse.success(200, user));
  };
}

const repository = new UserRepository(prisma);
const service = new UserService(repository);

export default new UserController(service);
