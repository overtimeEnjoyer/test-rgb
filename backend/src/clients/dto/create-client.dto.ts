import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

export class CreateClientDto {
  @ApiProperty({ example: 'John Doe' })
  @Transform(({ value }: { value: string }) => value?.trim())
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name: string;

  @ApiProperty({ example: 'john@example.com' })
  @Transform(({ value }: { value: string }) => value?.trim().toLowerCase())
  @IsEmail()
  @MaxLength(160)
  email: string;

  @ApiPropertyOptional({ example: '+380931112233' })
  @Transform(({ value }: { value: string | undefined }) => {
    const normalized = value?.trim();
    return normalized ? normalized : undefined;
  })
  @IsOptional()
  @IsString()
  @Matches(/^\+?[0-9\-()\s]{7,20}$/, { message: 'phone has invalid format' })
  phone?: string;
}
