import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { DealsService } from './deals.service';
import { CreateDealDto } from './dto/create-deal.dto';
import { GetDealsQueryDto } from './dto/get-deals-query.dto';
import { UpdateDealDto } from './dto/update-deal.dto';

@ApiTags('deals')
@Controller('deals')
export class DealsController {
  constructor(private readonly dealsService: DealsService) {}

  @Post()
  @ApiOperation({ summary: 'Create deal' })
  @ApiCreatedResponse({ description: 'Deal created' })
  create(@Body() dto: CreateDealDto) {
    return this.dealsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List deals with optional filters' })
  @ApiOkResponse({ description: 'List of deals' })
  findAll(@Query() query: GetDealsQueryDto) {
    return this.dealsService.findAll(query);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update deal' })
  @ApiOkResponse({ description: 'Updated deal' })
  update(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: UpdateDealDto) {
    return this.dealsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete deal' })
  @ApiNoContentResponse({ description: 'Deal deleted' })
  remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.dealsService.remove(id);
  }
}
