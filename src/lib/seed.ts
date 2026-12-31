import { sql } from "@/lib/db";
import { hashPassword } from "@/lib/auth";

const DEMO_PASSWORD = "deployboard123";

export async function ensureSeedData() {
  const existing = await sql<{ count: string }>(
    "select count(*)::text as count from users",
  );
  if (Number(existing[0]?.count ?? 0) > 0) return;

  const hash = await hashPassword(DEMO_PASSWORD);

  const adminId = await insertUser(
    "admin@deployboard.dev",
    hash,
    "Ada Admin",
    "admin",
  );
  const deployerId = await insertUser(
    "deployer@deployboard.dev",
    hash,
    "Dev Deployer",
    "deployer",
  );
  await insertUser(
    "viewer@deployboard.dev",
    hash,
    "Vera Viewer",
    "viewer",
  );

  const serviceRows = await sql<{ id: string }>(
    `insert into services (name, description, repo_url, created_by)
     values ($1, $2, $3, $4)
     returning id`,
    [
      "checkout-api",
      "Sample checkout service used to demo release workflows.",
      "https://github.com/example/checkout-api",
      adminId,
    ],
  );
  const serviceId = serviceRows[0].id;

  let stagingId = "";
  for (const name of ["dev", "staging", "prod"] as const) {
    const envRows = await sql<{ id: string }>(
      `insert into environments (service_id, name)
       values ($1, $2)
       returning id`,
      [serviceId, name],
    );
    if (name === "staging") stagingId = envRows[0].id;
  }

  const releaseRows = await sql<{ id: string }>(
    `insert into releases
       (service_id, environment_id, version, notes, status, created_by)
     values ($1, $2, $3, $4, $5, $6)
     returning id`,
    [
      serviceId,
      stagingId,
      "v1.0.0",
      "Seeded healthy release for demos.",
      "healthy",
      deployerId,
    ],
  );

  await sql(
    `insert into audit_logs (actor_id, action, entity_type, entity_id, detail)
     values ($1, $2, $3, $4, $5)`,
    [
      adminId,
      "seed",
      "release",
      releaseRows[0].id,
      "Demo users and checkout-api seeded.",
    ],
  );
}

async function insertUser(
  email: string,
  passwordHash: string,
  name: string,
  role: "admin" | "deployer" | "viewer",
) {
  const rows = await sql<{ id: string }>(
    `insert into users (email, password_hash, name, role)
     values ($1, $2, $3, $4)
     returning id`,
    [email, passwordHash, name, role],
  );
  return rows[0].id;
}