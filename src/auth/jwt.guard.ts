import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";

export type AuthRequest = { headers: { authorization?: string }; operatorId: string };

@Injectable()
export class JwtGuard implements CanActivate {
  constructor(private jwt: JwtService) { }
  async canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<AuthRequest>();
    const token = /^Bearer (\S+)$/i.exec(req.headers.authorization ?? "")?.[1];
    if (!token) throw new UnauthorizedException();
    try {
      const claims = await this.jwt.verifyAsync(token);
      if (typeof claims.sub !== "string" || !claims.sub || !claims.exp)
        throw new UnauthorizedException();
      req.operatorId = claims.sub;
      return true;
    } catch { throw new UnauthorizedException(); }
  }
}
