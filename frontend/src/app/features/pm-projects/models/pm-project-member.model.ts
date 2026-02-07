/**
 * Project Member DTO
 */
export interface PMProjectMember {
    id: number;
    projectId: number;
    userId: number;
    fullName: string;
    email: string;
    projectRole?: string;
    createdAt: string;
}

/**
 * Add Project Member DTO
 */
export interface AddPMProjectMemberDto {
    userId: number;
    projectRole?: string;
}

/**
 * Update Project Member DTO
 */
export interface UpdatePMProjectMemberDto {
    projectRole: string;
}
