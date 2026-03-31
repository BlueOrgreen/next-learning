# Prisma

## 数据迁移

当目前为止，我们还没有生成数据结构，所以无法操作数据。我们可以先通过以下方式生成数据表结构

1. 使用 `migrate` 命令来生成数据迁移文件，这些生成的 sql 文件可以用来生成以及同步数据表结构。在开发环境中修改 schema 模型后，可以通过重新生成迁移，然后同步表结构这样就不会破坏生产环境中的数据了

2. 同步表结构。一般来说，我们需要用到 `push` 命令把修改的模型推送到表结构以使数据模型和数据表结构同步。但是，如果已经存在一个数据库，那么我们也可以使用 `pull` 命令来反向通过表结构生成模型

3. 数据模型和数据库表结构同步后，我们还需要操作数据。但是，因为 `prisma` 不像 typeorm 这些通过 ts 直接定义模型的 ORM，而是通过 schema 来定义的。所以，定义好模型后，数据操作的方法和类型是不存在的。`generate` 命令就是用来通过定义的 schema 模型生成用于数据操作的 ts 方法和类型的。这些生成的 ts 方法和类型会存在于node_modules中，而我们提交代码到仓库后，node_modules是 ignore 的。所以生产环境下，在每次部署完后我们还需要运行这个命令来生成一下 ts 相关的东西

#### 首先生成迁移

```bash
pnpm prisma migrate dev --create-only --skip-generate --name init
```

| 参数            | 作用                             |
|-----------------|----------------------------------|
| prisma          | Prisma CLI 工具                  |
| migrate dev     | 在开发环境中运行迁移（开发专用） |
| --create-only   | 只创建迁移文件，不执行数据库变更 |
| --skip-generate | 跳过 Prisma Client 的自动生成    |
| --name init     | 迁移文件名称为 init              |

这个命令会：
1. 根据 Prisma schema 中的模型定义，生成一个名为 init 的 SQL 迁移文件
2. 不会实际修改数据库（因为加了 --create-only）
3. 不会重新生成 Prisma Client（因为加了 --skip-generate）

#### 运行迁移

```bash
pnpm prisma db push
```

#### 生成 ts 类型和方法

最后，需要使用 `generate` 命令生成 ts 类型和方法，并重载 `vscode` 窗口

```bash
pnpm prisma generate
```

#### 合并

另外，其实上面的所有命令可以直接整合为一条命令。如下命令所示，直接使用pnpm prisma migrate dev命令即可实现生成迁移、运行迁移、生成 TS 三个功能每当我们模型定义有改变，比如修改字段，新增模型等。就需要使用以上三个命令来同步数据库，或者只使用migrate命令一条也可以

```bash
pnpm prisma migrate dev --name update

# --name update 给新生成的迁移文件（migration）命名为 update
```

## db script

- `dbg`：生成 ts 文件（数据操作的类型、方法等）
- `dbp`：把迁移中的 sql 推送（同步）到数据库
- `dbmc`：生成用于迁移的 sql 文件
- `dbm`：用于生成迁移文件、运行迁移、生成 ts 文件
- `dbmr`：重置数据库，也就是删除现有的表结构，然后使用迁移文件重新生成。而不是在原有数据库结构的基础上通过合并迁移的方式修改数据库（这个命令生产环境下严禁使用，相当于直接删除所有数据表，导致数据丢失！）
- `dbmd`： 在生成环境下运行所有迁移从而把数据库表结构更新到最新的迁移
- `dbs`: 执行种子 seed 文件, 重载测试数据