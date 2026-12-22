import jwt, { JwtPayload } from 'jsonwebtoken';
import { AppConfig } from '../../config/env';
import { UserPlan, UserRecord } from '../../types/contracts';
import { UnauthorizedError } from '../../utils/errors';

export interface AuthTokenClaims {
  sub: string;
  email: string;
  name: string;
  plan: UserPlan;
}

export class JwtService {
  constructor(private readonly config: AppConfig) {}

  signAccessToken(user: Pick<UserRecord, 'id' | 'email' | 'name' | 'plan'>): {
    token: string;
    expiresIn: string;
  } {
    const payload: AuthTokenClaims = {
      sub: user.id,
      email: user.email,
      name: user.name,
      plan: user.plan,
    };

    const token = jwt.sign(payload, this.config.JWT_SECRET, {
      algorithm: 'HS256',
      expiresIn: this.config.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
      issuer: this.config.JWT_ISSUER,
      audience: this.config.JWT_AUDIENCE,
    });

    return {
      token,
      expiresIn: this.config.JWT_EXPIRES_IN,
    };
  }

  verifyAccessToken(token: string): AuthTokenClaims {
    try {
      const decoded = jwt.verify(token, this.config.JWT_SECRET, {
        algorithms: ['HS256'],
        issuer: this.config.JWT_ISSUER,
        audience: this.config.JWT_AUDIENCE,
      }) as JwtPayload & Partial<AuthTokenClaims>;

      if (!decoded.sub || !decoded.email || !decoded.name || !decoded.plan) {
        throw new UnauthorizedError('Invalid authentication token payload');
      }

      return {
        sub: decoded.sub,
        email: decoded.email,
        name: decoded.name,
        plan: decoded.plan,
      };
    } catch (error) {
      if (error instanceof UnauthorizedError) throw error;
      throw new UnauthorizedError('Invalid or expired authentication token');
    }
  }
}
