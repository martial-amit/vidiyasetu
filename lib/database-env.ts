function configuredUrl(value: string | undefined): string | undefined {
  return value?.trim() && !value.includes("xxxx") ? value : undefined;
}

export function databaseUrl(): string | undefined {
  return configuredUrl(process.env.DATABASE_URL) ?? configuredUrl(process.env.POSTGRES_PRISMA_URL);
}

export function directDatabaseUrl(): string | undefined {
  return configuredUrl(process.env.DIRECT_URL) ?? configuredUrl(process.env.POSTGRES_URL_NON_POOLING);
}
