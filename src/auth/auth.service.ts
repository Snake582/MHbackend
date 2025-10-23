import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UserService } from 'src/users/users.service';
import { LoginDto } from './dto/login.dto';
import { CreateUserDto } from 'src/users/dto/create-user.dto';import { User } from 'src/users/entities/user.entity';
import { instanceToPlain } from 'class-transformer';


// Type d’utilisateur sans mot de passe
type SafeUser = Omit<User, 'password'>;

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<SafeUser> {
    const user = await this.userService.findByEmail(email);
    if (user && (await bcrypt.compare(password, user.password))) {
      // Supprimer le mot de passe en toute sécurité
      const { password: _, ...safeUser } = user;
      return safeUser;
    }
    throw new UnauthorizedException('Email ou mot de passe invalide');
  }

  async login(loginDto: LoginDto): Promise<{ access_token: string; user: SafeUser }> {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    const payload = { sub: user.id, role: user.role };

    return {
      access_token: this.jwtService.sign(payload),
      user,
    };
  }

  async register(createUserDto: CreateUserDto): Promise<{ user: SafeUser; access_token: string }> {
    const newUser = await this.userService.create(createUserDto);
    const payload = { sub: newUser.id, email: newUser.email, role: newUser.role };

    return {
      user: instanceToPlain(newUser) as SafeUser,
      access_token: this.jwtService.sign(payload),
    };
  }
}
