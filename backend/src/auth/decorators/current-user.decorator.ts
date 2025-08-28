/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { User } from '../../users/schemas/user.schema';

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): User => {
    // GraphQL
    const gqlCtx = GqlExecutionContext.create(ctx);
    if (gqlCtx.getType() === 'graphql') {
      const { req } = gqlCtx.getContext();
      return req.user;
    }

    // HTTP
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
