import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import type { Cache } from 'cache-manager';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    private readonly prismaService: PrismaService,
    @Inject(CACHE_MANAGER) private redis: Cache
  ) {}

  async getCachedCategories() {
    let categories: any[] = [];
    const cache = await this.redis.get('categories');
    if (cache && Array.isArray(cache)) {
      categories = cache;
    }
    return categories;
  }
  /**
   * @summary Create a new category
   * @param createCategoryDto - Data Transfer Object containing category creation data
   * @returns The created category
   */
  async create(createCategoryDto: CreateCategoryDto) {
    const exists = await this.prismaService.category.findUnique({
      where: { name: createCategoryDto.name },
    });
    if (exists) {
      throw new BadRequestException('Category already exists');
    }

    const category = await this.prismaService.category.create({
      data: {
        name: createCategoryDto.name,
      },
    });

    const categories = await this.getCachedCategories();
    categories.push(category);
    await this.redis.set('categories', categories);

    return category;
  }

  /**
   * @summary Retrieve all categories
   * @returns An array of all categories
   */
  async findAll() {
    const cache = await this.redis.get('categories');
    if (cache) return cache;
    const categories = await this.prismaService.category.findMany();

    await this.redis.set('categories', categories);
    return categories;
  }

  /**
   * @summary Retrieve a category by its ID
   * @param id - The ID of the category to retrieve
   * @returns The category with the specified ID
   */
  async findOne(id: number) {
    const cache = await this.redis.get(`category:${id}`);
    if (cache) return cache;

    const exists = await this.prismaService.category.findUnique({
      where: { id },
    });
    if (!exists) {
      throw new BadRequestException('Category not found');
    }

    const category = await this.prismaService.category.findUnique({
      where: { id },
    });

    await this.redis.set(`category:${id}`, category);

    return category;
  }

  /**
   * @summary Update a category by its ID
   * @param id - The ID of the category to update
   * @param updateCategoryDto - Data Transfer Object containing category update data
   * @returns The updated category
   */
  async update(id: number, updateCategoryDto: UpdateCategoryDto) {
    const cache = await this.redis.get(`category:${id}`);

    let exists = cache;
    if (!cache) {
      exists = await this.prismaService.category.findUnique({
        where: { id },
      });
    }

    if (!exists) {
      throw new BadRequestException('Category not found');
    }

    const category = await this.prismaService.category.update({
      where: { id },
      data: {
        name: updateCategoryDto.name,
      },
    });

    await this.redis.set(`category:${id}`, category);
    const categories = await this.getCachedCategories();
    categories.forEach((ele) => {
      if (ele.id === id) {
        ele.name = category.name;
      }
    });

    await this.redis.set(`categories`, categories);
    return category;
  }

  /**
   * @summary Remove a category by its ID
   * @param id - The ID of the category to remove
   * @returns The removed category
   */
  async remove(id: number) {
    const exists = await this.prismaService.category.findUnique({
      where: { id },
    });
    if (!exists) {
      throw new BadRequestException('Category not found');
    }

    const category = await this.prismaService.category.delete({
      where: { id },
    });

    await this.redis.del(`category:${id}`);
    let categories = await this.getCachedCategories();
    categories = categories.filter((ele) => ele.id !== id);
    console.log(categories);
    await this.redis.set(`categories`, categories);
    return category;
  }
}
