import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { User } from '../users/user.entity';
import { DuplicateEmailException } from '../common/exceptions/domain.exceptions';

jest.mock('bcrypt', () => ({
  compare: jest.fn(),
  hash: jest.fn(),
}));

const mockedBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;

describe('AuthService', () => {
  let service: AuthService;
  let usersService: Partial<Record<keyof UsersService, jest.Mock>>;
  let jwtService: Partial<Record<keyof JwtService, jest.Mock>>;

  const buildUser = (overrides: Partial<User> = {}): User => ({
    id: 'user-1',
    email: 'jane@example.com',
    password: 'hashed-password',
    name: 'Jane',
    hashedRefreshToken: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  });

  beforeEach(async () => {
    usersService = {
      create: jest.fn(),
      findByEmail: jest.fn(),
      findById: jest.fn(),
      setHashedRefreshToken: jest.fn(),
    };
    jwtService = {
      signAsync: jest.fn().mockResolvedValue('signed-token'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: JwtService, useValue: jwtService },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockReturnValue({
              secret: 'access-secret',
              expiresIn: '15m',
              refreshSecret: 'refresh-secret',
              refreshExpiresIn: '7d',
            }),
          },
        },
      ],
    }).compile();

    service = module.get(AuthService);
  });

  describe('register', () => {
    it('propagates a DuplicateEmailException when the email is taken', async () => {
      usersService.create!.mockRejectedValue(
        new DuplicateEmailException('jane@example.com'),
      );

      await expect(
        service.register({
          email: 'jane@example.com',
          password: 'StrongP@ss1',
        }),
      ).rejects.toBeInstanceOf(DuplicateEmailException);
    });

    it('hashes the password and issues tokens on success', async () => {
      const user = buildUser();
      usersService.create!.mockResolvedValue(user);
      mockedBcrypt.hash.mockResolvedValue('hashed-refresh' as never);

      const result = await service.register({
        email: user.email,
        password: 'StrongP@ss1',
        name: user.name!,
      });

      expect(usersService.create).toHaveBeenCalledWith(
        user.email,
        expect.any(String),
        user.name,
      );
      expect(result.accessToken).toBe('signed-token');
      expect(result.user.email).toBe(user.email);
    });
  });

  describe('login', () => {
    it('throws UnauthorizedException when the user does not exist', async () => {
      usersService.findByEmail!.mockResolvedValue(null);

      await expect(
        service.login({ email: 'nobody@example.com', password: 'whatever1' }),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('throws UnauthorizedException on a wrong password', async () => {
      const user = buildUser();
      usersService.findByEmail!.mockResolvedValue(user);
      mockedBcrypt.compare.mockResolvedValue(false as never);

      await expect(
        service.login({ email: user.email, password: 'wrong-password' }),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('returns tokens on valid credentials', async () => {
      const user = buildUser();
      usersService.findByEmail!.mockResolvedValue(user);
      mockedBcrypt.compare.mockResolvedValue(true as never);
      mockedBcrypt.hash.mockResolvedValue('hashed-refresh' as never);

      const result = await service.login({
        email: user.email,
        password: 'correct-password',
      });

      expect(result.accessToken).toBe('signed-token');
      expect(result.refreshToken).toBe('signed-token');
      expect(usersService.setHashedRefreshToken).toHaveBeenCalledWith(
        user.id,
        'hashed-refresh',
      );
    });
  });

  describe('refreshTokens', () => {
    it('throws ForbiddenException when the user has no stored refresh token', async () => {
      usersService.findById!.mockResolvedValue(
        buildUser({ hashedRefreshToken: null }),
      );

      await expect(
        service.refreshTokens('user-1', 'some-refresh-token'),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });

    it('throws ForbiddenException when the presented token does not match', async () => {
      usersService.findById!.mockResolvedValue(
        buildUser({ hashedRefreshToken: 'stored-hash' }),
      );
      mockedBcrypt.compare.mockResolvedValue(false as never);

      await expect(
        service.refreshTokens('user-1', 'wrong-token'),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });
  });
});
