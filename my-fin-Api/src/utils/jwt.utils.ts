
import jwt from 'jsonwebtoken';
import { jwtConfig } from '../config/jwt.config';
import { TokenPayload } from '../models/Auth';

export class JwtUtils {
  
  // Gerar Access Token (token principal - curta duração)
  static generateAccessToken(payload: TokenPayload): string {
    return jwt.sign(payload, jwtConfig.secret, {
      expiresIn: jwtConfig.expiresIn
    });
  }
  
  // Gerar Refresh Token (token de renovação - longa duração)
  static generateRefreshToken(payload: TokenPayload): string {
    return jwt.sign(payload, jwtConfig.refreshSecret, {
      expiresIn: jwtConfig.refreshExpiresIn
    });
  }
  
  // Gerar ambos os tokens
  static generateTokens(payload: TokenPayload) {
    return {
      accessToken: this.generateAccessToken(payload),
      refreshToken: this.generateRefreshToken(payload)
    };
  }
  
  // Verificar Access Token
  static verifyAccessToken(token: string): TokenPayload | null {
    try {
      const decoded = jwt.verify(token, jwtConfig.secret) as TokenPayload;
      return decoded;
    } catch (error) {
      return null;
    }
  }
  
  // Verificar Refresh Token
  static verifyRefreshToken(token: string): TokenPayload | null {
    try {
      const decoded = jwt.verify(token, jwtConfig.refreshSecret) as TokenPayload;
      return decoded;
    } catch (error) {
      return null;
    }
  }
  
  // Decodificar token sem verificar (útil para debug)
  static decodeToken(token: string): TokenPayload | null {
    try {
      return jwt.decode(token) as TokenPayload;
    } catch (error) {
      return null;
    }
  }
  
  // Verificar se token está expirado
  static isTokenExpired(token: string): boolean {
    const decoded = this.decodeToken(token);
    if (!decoded) return true;
    
    const exp = (decoded as any).exp;
    if (!exp) return true;
    
    return Date.now() >= exp * 1000;
  }
}
