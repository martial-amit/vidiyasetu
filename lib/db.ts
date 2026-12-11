/**
 * Prisma singleton with a multi-tenant query extension.
 *
 * Use `withTenant(schoolId, () => db.someModel.find...())` inside a server
 * action / route handler — the extension auto-injects `schoolId` into
 * `where` and `data` for every tenant-scoped model. This is a *belt-and-
 * suspenders* layer; explicit schoolId in queries is still preferred for
 * clarity and aggregate operations.
 */
import { PrismaClient, Prisma } from "@prisma/client";
import { AsyncLocalStorage } from "node:async_hooks";
import { databaseUrl } from "./database-env";

type TenantCtx = { schoolId: string };
const tenantStore = new AsyncLocalStorage<TenantCtx>();

export function withTenant<T>(schoolId: string, fn: () => Promise<T>): Promise<T> {
  return tenantStore.run({ schoolId }, fn);
}

export function currentTenant(): string | undefined {
  return tenantStore.getStore()?.schoolId;
}

const TENANT_MODELS = new Set<Prisma.ModelName>([
  "User",
  "AcademicYear",
  "Class",
  "Subject",
  "Student",
  "Teacher",
  "Attendance",
  "FeeStructure",
  "FeePayment",
  "Receipt",
  "Homework",
  "Exam",
  "Notice",
  "WhatsAppQueue",
  "WhatsAppLog",
  "AuditLog",
]);

const READ_OPS = new Set([
  "findUnique",
  "findUniqueOrThrow",
  "findFirst",
  "findFirstOrThrow",
  "findMany",
  "count",
  "aggregate",
  "groupBy",
]);

const WRITE_FILTER_OPS = new Set([
  "update",
  "updateMany",
  "delete",
  "deleteMany",
  "upsert",
]);

function buildClient() {
  const url = databaseUrl();
  const base = new PrismaClient({
    ...(url ? { datasourceUrl: url } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

  return base.$extends({
    name: "tenant-guard",
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          const ctx = tenantStore.getStore();
          if (!ctx?.schoolId || !model || !TENANT_MODELS.has(model as Prisma.ModelName)) {
            return query(args);
          }
          const a = args as Record<string, unknown>;

          if (READ_OPS.has(operation)) {
            a.where = { ...((a.where as object) ?? {}), schoolId: ctx.schoolId };
          } else if (WRITE_FILTER_OPS.has(operation)) {
            a.where = { ...((a.where as object) ?? {}), schoolId: ctx.schoolId };
            if (operation === "upsert") {
              a.create = { ...((a.create as object) ?? {}), schoolId: ctx.schoolId };
              a.update = { ...((a.update as object) ?? {}) };
            }
          } else if (operation === "create") {
            a.data = { ...((a.data as object) ?? {}), schoolId: ctx.schoolId };
          } else if (operation === "createMany" || operation === "createManyAndReturn") {
            const data = (a.data as Record<string, unknown> | Record<string, unknown>[]) ?? {};
            a.data = Array.isArray(data)
              ? data.map((d) => ({ ...d, schoolId: ctx.schoolId }))
              : { ...data, schoolId: ctx.schoolId };
          }
          return query(args);
        },
      },
    },
  });
}

declare global {
  var __vidiyasetu_prisma__: ReturnType<typeof buildClient> | undefined;
}

export const db = globalThis.__vidiyasetu_prisma__ ?? buildClient();
if (process.env.NODE_ENV !== "production") globalThis.__vidiyasetu_prisma__ = db;
