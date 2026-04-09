import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';

import { DRIZZLE } from '../db/db.module';
import { AuthService } from './auth.service';

jest.mock('bcrypt');

const mockDb = {
  select: jest.fn().mockReturnThis(),
  from: jest.fn().mockReturnThis(),
  where: jest.fn().mockReturnThis(),
  limit: jest.fn().mockReturnThis(),
  insert: jest.fn().mockReturnThis(),
  values: jest.fn().mockReturnThis(),
  returning: jest.fn(),
};

const mockJwtService = {
  sign: jest.fn().mockReturnValue('mock.jwt.token'),
};

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: DRIZZLE, useValue: mockDb },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  describe('register', () => {
    const dto = { name: 'Ali', email: 'ali@test.com', password: '123456' };

    it('throws ConflictException when the email is already registered', async () => {
      mockDb.limit.mockResolvedValueOnce([{ id: 'existing' }]);

      await expect(service.register(dto)).rejects.toThrow(ConflictException);
    });

    it('registers a new user and returns a token', async () => {
      mockDb.limit.mockResolvedValueOnce([]);
      (bcrypt.hash as jest.Mock).mockResolvedValueOnce('hashed_pw');
      mockDb.returning.mockResolvedValueOnce([
        {
          id: 'new-id',
          email: dto.email,
          name: dto.name,
        },
      ]);

      const result = await service.register(dto);

      expect(bcrypt.hash).toHaveBeenCalledWith(dto.password, 10);
      expect(result.access_token).toBe('mock.jwt.token');
    });
  });

  describe('login', () => {
    const dto = { email: 'ali@test.com', password: '123456' };

    it('throws UnauthorizedException when the user cannot be found', async () => {
      mockDb.limit.mockResolvedValueOnce([]);

      await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
    });

    it('throws UnauthorizedException when the password is incorrect', async () => {
      mockDb.limit.mockResolvedValueOnce([{ id: '1', password: 'hashed' }]);
      (bcrypt.compare as jest.Mock).mockResolvedValueOnce(false);

      await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
    });

    it('returns a token for valid credentials', async () => {
      mockDb.limit.mockResolvedValueOnce([
        {
          id: '1',
          email: dto.email,
          password: 'hashed',
        },
      ]);
      (bcrypt.compare as jest.Mock).mockResolvedValueOnce(true);

      const result = await service.login(dto);

      expect(result.access_token).toBe('mock.jwt.token');
    });
  });
});
