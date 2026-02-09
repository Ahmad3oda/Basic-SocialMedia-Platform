/* eslint-disable @typescript-eslint/no-unused-vars */
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';

dotenv.config();

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL as string,
});

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  await prisma.postMedia.deleteMany();
  await prisma.profileMedia.deleteMany();
  await prisma.bookmark.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.post.deleteMany();
  await prisma.category.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.user.deleteMany();
  await prisma.role.deleteMany();
  await prisma.permission.deleteMany();

  // permissions
  const permissions = await prisma.permission.createMany({
    data: [
      { name: 'CREATE_POST' },
      { name: 'EDIT_POST' },
      { name: 'DELETE_POST' },
      { name: 'VIEW_POST' },
      { name: 'CREATE_COMMENT' },
      { name: 'DELETE_COMMENT' },
    ],
  });

  // roles
  const adminRole = await prisma.role.create({
    data: { name: 'ADMIN' },
  });

  const userRole = await prisma.role.create({
    data: { name: 'USER' },
  });

  // give permissions to roles
  const allPermissions = await prisma.permission.findMany();
  for (const permission of allPermissions) {
    await prisma.role.update({
      where: { id: adminRole.id },
      data: {
        rolePermissions: {
          connect: {
            id: permission.id,
          },
        },
      },
    });
  }

  for (const permission of allPermissions.slice(0, 4)) {
    await prisma.role.update({
      where: { id: userRole.id },
      data: {
        rolePermissions: {
          connect: {
            id: permission.id,
          },
        },
      },
    });
  }

  // users
  const hashedPassword = await bcrypt.hash('123456', 10);

  const user1 = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      name: 'Admin',
      password: hashedPassword,
      roles: {
        connect: { id: adminRole.id },
      },
    },
  });

  const user2 = await prisma.user.create({
    data: {
      email: 'ouda@example.com',
      name: 'Ahmed Ouda',
      password: hashedPassword,
      roles: {
        connect: { id: userRole.id },
      },
    },
  });

  const user3 = await prisma.user.create({
    data: {
      email: 'Gojo@example.com',
      name: 'Gojo Saturo',
      password: hashedPassword,
      roles: {
        connect: { id: userRole.id },
      },
    },
  });

  // profiles
  await prisma.profile.create({
    data: {
      userId: user1.id,
      bio: 'Im an admin',
      age: 30,
    },
  });

  await prisma.profile.create({
    data: {
      userId: user2.id,
      bio: 'Hi',
      age: 22,
    },
  });

  // categories
  const category1 = await prisma.category.create({
    data: { name: 'Technology' },
  });

  const category2 = await prisma.category.create({
    data: { name: 'Science' },
  });

  const category3 = await prisma.category.create({
    data: { name: 'Comedy' },
  });

  // posts
  const post1 = await prisma.post.create({
    data: {
      content: 'This post is about technology',
      authorId: user1.id,
      categories: {
        connect: [{ id: category1.id }],
      },
    },
  });

  const post2 = await prisma.post.create({
    data: {
      content: 'Science is fun!',
      authorId: user2.id,
      categories: {
        connect: [{ id: category3.id }],
      },
    },
  });

  const post3 = await prisma.post.create({
    data: {
      content: 'Haha lmao',
      authorId: user3.id,
      categories: {
        connect: [{ id: category2.id }],
      },
    },
  });

  //   // Create comments
  //   await prisma.comment.create({
  //     data: {
  //       content: 'Great post!',
  //       postId: post1.id,
  //       authorId: user2.id,
  //     },
  //   });

  //   await prisma.comment.create({
  //     data: {
  //       content: 'Thanks for sharing!',
  //       postId: post2.id,
  //       authorId: user1.id,
  //     },
  //   });

  //   // Create bookmarks
  //   await prisma.bookmark.create({
  //     data: {
  //       userId: user1.id,
  //       postId: post2.id,
  //     },
  //   });

  //   await prisma.bookmark.create({
  //     data: {
  //       userId: user2.id,
  //       postId: post3.id,
  //     },
  //   });

  console.log('seeded successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
