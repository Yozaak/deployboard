export type Role = 'admin' | 'viewer' | 'deployer';

export type ReleaseStatus = 'pending' | 'deploying' | 'healthy' | 'failed' | 'rolled_back';

export const RELEASE_TRANSITIONS: Record<ReleaseStatus, ReleaseStatus[]> = {
  pending: ["deploying"],
  deploying: ["healthy", "failed"],
  healthy: ["rolled_back"],
  failed: ["pending"],
  rolled_back: ["pending"],
};

export type EnvironmentName = 'dev' | 'staging' | 'prod';

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
};

export type ServiceRow = {
    id: string;
    name: string;
    description: string;
    repo_url: string;
    created_by: string;
}

export type EnvironmentRow = {
    id: string;
    service_id: string;
    name: EnvironmentName;
}

export type ReleaseRow = {
    id: string;
    service_id: string;
    environment_id: string;
    version: string;
    notes: string;
    status: ReleaseStatus;
    created_by: string;
}

export type AuditLogRow = {
    id: string;
    actor_id: string | null;
    action: string;
    entity_type: string;
    entity_id: string | null;
    detail: string;
}