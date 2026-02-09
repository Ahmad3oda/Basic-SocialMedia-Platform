import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  SerializeOptions,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiOperation } from '@nestjs/swagger';
import { Public } from 'src/decorators/is-public.decorator';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CategorySerializer } from './serializer/category.serializer';

@Controller({ path: 'categories', version: '1' })
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  /**
   * @summary Create a new category
   * @route POST /categories
   * @access Protected
   * @param createCategoryDto - Data Transfer Object containing category creation data
   * @returns The created category
   */
  @ApiOperation({
    summary: 'Create a new category',
    description: 'Create a new category for posts',
  })
  @ApiCreatedResponse({
    description: 'The category has been successfully created.',
    type: CreateCategoryDto,
  })
  @SerializeOptions({ type: CategorySerializer })
  @HttpCode(201)
  @Post()
  create(@Body() createCategoryDto: CreateCategoryDto) {
    return this.categoriesService.create(createCategoryDto);
  }

  /**
   * @summary Retrieve all categories
   * @route GET /categories
   * @access Public
   * @returns An array of all categories
   */
  @ApiOperation({
    summary: 'Retrieve all categories',
    description: 'Get a list of all categories',
  })
  @ApiCreatedResponse({
    description: 'An array of all categories',
    type: [CreateCategoryDto],
  })
  @Public()
  @SerializeOptions({ type: CategorySerializer })
  @Get()
  findAll() {
    return this.categoriesService.findAll();
  }

  /**
   * @summary Retrieve a category by its ID
   * @route GET /categories/:id
   * @access Public
   * @param id - The ID of the category to retrieve
   * @returns The category with the specified ID
   */
  @ApiOperation({
    summary: 'Retrieve a category by its ID',
    description: 'Get a category using its unique ID',
  })
  @ApiCreatedResponse({
    description: 'The category with the specified ID',
    type: CreateCategoryDto,
  })
  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.categoriesService.findOne(+id);
  }

  /**
   * @summary Update a category by its ID
   * @route PATCH /categories/:id
   * @access Protected
   * @param id - The ID of the category to update
   * @param updateCategoryDto - Data Transfer Object containing category update data
   * @returns The updated category
   */
  @ApiOperation({
    summary: 'Update a category by its ID',
    description: 'Update a category using its unique ID',
  })
  @ApiCreatedResponse({
    description: 'The updated category',
    type: CreateCategoryDto,
  })
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    return this.categoriesService.update(+id, updateCategoryDto);
  }

  /**
   * @summary Remove a category by its ID
   * @route DELETE /categories/:id
   * @access Protected
   * @param id - The ID of the category to delete
   * @param updateCategoryDto - Data Transfer Object containing category delete data
   * @returns The deleted category
   */
  @ApiOperation({
    summary: 'Delete a category by its ID',
    description: 'Delete a category using its unique ID',
  })
  @ApiCreatedResponse({
    description: 'The deleted category',
    type: CreateCategoryDto,
  })
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.categoriesService.remove(+id);
  }
}
