import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  Query,
  UseInterceptors,
  UploadedFile,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductDto } from './dto/query-product.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { Response } from 'express';
import * as path from 'path';
import * as fs from 'fs';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/enums/roles.enum';

@Controller('products')
export class ProductsController {
  constructor(private readonly svc: ProductsService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN, Role.OPERATOR)
  create(@Body() dto: CreateProductDto) {
    return this.svc.create(dto);
  }

  @Get()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN, Role.OPERATOR)
  findAll(@Query() query: QueryProductDto) {
    return this.svc.search(query);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN, Role.OPERATOR)
  update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    // const userId = (req.user as any)?.sub;
    return this.svc.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN, Role.OPERATOR)
  remove(@Param('id') id: string) {
    return this.svc.remove(id);
  }

  // Upload CSV
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN, Role.OPERATOR)
  @Post('import')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (_, file, cb) =>
          cb(null, `${Date.now()}-${file.originalname}`),
      }),
      fileFilter: (_, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null, ext === '.csv');
      },
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    }),
  )
  async importCsv(@UploadedFile() file: Express.Multer.File) {
    if (!file) return { imported: 0, errors: [{ error: 'No file' }] };
    const result = await this.svc.importCsv(file.path);
    // optionally delete uploaded file
    fs.unlink(file.path, () => {});
    return result;
  }

  // Export CSV
  @Get('export')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN, Role.OPERATOR)
  async exportCsv(@Res() res: Response, @Query() query: QueryProductDto) {
    // Configuramos cabeceras HTTP para descarga
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="products_${new Date().toISOString()}.csv"`,
    );

    // Escribimos el CSV directamente al stream de respuesta
    await this.svc.exportCsv(res, query);
  }

  @Get(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN, Role.OPERATOR)
  findOne(@Param('id') id: string) {
    return this.svc.findOne(id);
  }
}
