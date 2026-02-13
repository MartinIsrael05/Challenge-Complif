import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'admin@complif.local' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'Complif123!' })
  @IsString()
  @MinLength(8)
  password!: string;
}
