import { IsOptional, IsNumberString, IsString, Matches } from 'class-validator';

export class QueryProductDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsNumberString()
  minPrice?: string;

  @IsOptional()
  @IsNumberString()
  maxPrice?: string;

  @IsOptional()
  @IsNumberString()
  page?: string;

  @IsOptional()
  @IsNumberString()
  limit?: string;

  @IsOptional()
  @Matches(/^[a-zA-Z0-9_\.]+:(ASC|DESC)$/i, {
    message: 'sort must be field:ASC|DESC',
  })
  sort?: string; // e.g. price:DESC or name:ASC
}
