import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InvitationService, Invitation } from '../../../core/services/invitation.service';
import { TeamService, TeamMember, LeaveType } from '../../../core/services/team.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
    selector: 'app-team',
    standalone: true,
    imports: [CommonModule, DatePipe, FormsModule],
    templateUrl: './team.component.html',
    styleUrls: ['./team.component.css']
})
export class TeamComponent implements OnInit {
    private invitationService = inject(InvitationService);
    private teamService = inject(TeamService);
    private authService = inject(AuthService);

    // Tab state
    activeTab: 'members' | 'invitations' | 'leaveTypes' = 'members';

    // Invitation state
    invitations: Invitation[] = [];
    generatedLink: string | null = null;
    inviteEmail = '';

    // Members state
    members: TeamMember[] = [];
    expandedMemberId: number | null = null;
    editingBalance: { memberId: number; leaveTypeId: number; value: number } | null = null;
    editingApprover: { memberId: number; approverId: number | null } | null = null;
    editingTaskNickName: { memberId: number; taskNickName: string | null } | null = null;

    // Leave Types state
    leaveTypes: LeaveType[] = [];
    newLeaveTypeName = '';
    newLeaveTypeDefaultDays = 10;
    editingLeaveType: { id: number; name: string; defaultDays: number } | null = null;

    // Common state
    loading = false;
    isAdmin = false;
    showCopiedMessage = false;
    error: string | null = null;
    success: string | null = null;

    ngOnInit() {
        const user = this.authService.getUser();
        this.isAdmin = user?.role === 'Admin';

        if (this.isAdmin) {
            this.loadMembers();
            this.loadInvitations();
            this.loadLeaveTypes();
        }
    }

    loadMembers() {
        this.teamService.getCompanyMembers().subscribe({
            next: (members) => {
                this.members = members;
            },
            error: () => {
                this.error = 'Failed to load team members.';
            }
        });
    }

    loadInvitations() {
        this.invitationService.getInvitations().subscribe({
            next: (invitations) => {
                this.invitations = invitations;
            },
            error: () => {
                this.error = 'Failed to load invitations.';
            }
        });
    }

    loadLeaveTypes() {
        this.teamService.getLeaveTypes().subscribe({
            next: (leaveTypes) => {
                this.leaveTypes = leaveTypes;
            },
            error: () => {
                this.error = 'Failed to load leave types.';
            }
        });
    }

    createInvitation() {
        if (!this.inviteEmail) return;

        this.loading = true;
        this.generatedLink = null;
        this.error = null;
        this.invitationService.createInvitation(this.inviteEmail).subscribe({
            next: (res) => {
                this.generatedLink = res.invitationLink;
                this.invitations.unshift(res.invitation);
                this.loading = false;
                this.inviteEmail = '';
                this.success = 'Invitation sent successfully!';
                setTimeout(() => this.success = null, 3000);
            },
            error: (err) => {
                this.error = typeof err.error === 'string' ? err.error : 'Failed to create invitation.';
                this.loading = false;
            }
        });
    }

    copyLink() {
        if (this.generatedLink) {
            navigator.clipboard.writeText(this.generatedLink);
            this.showCopiedMessage = true;
            setTimeout(() => this.showCopiedMessage = false, 3000);
        }
    }

    // Members management
    toggleMemberExpand(memberId: number) {
        this.expandedMemberId = this.expandedMemberId === memberId ? null : memberId;
        this.editingBalance = null;
    }

    startEditBalance(memberId: number, leaveTypeId: number, currentValue: number) {
        this.editingBalance = { memberId, leaveTypeId, value: currentValue };
    }

    saveBalance() {
        if (!this.editingBalance) return;

        this.loading = true;
        this.teamService.updateUserBalance(
            this.editingBalance.memberId,
            this.editingBalance.leaveTypeId,
            this.editingBalance.value
        ).subscribe({
            next: () => {
                this.loadMembers();
                this.editingBalance = null;
                this.loading = false;
                this.success = 'Balance updated successfully!';
                setTimeout(() => this.success = null, 3000);
            },
            error: () => {
                this.error = 'Failed to update balance.';
                this.loading = false;
            }
        });
    }

    cancelEditBalance() {
        this.editingBalance = null;
    }

    // Approver management
    startEditApprover(member: TeamMember) {
        this.editingApprover = { memberId: member.id, approverId: member.approverId || null };
    }

    // Role management
    editingRole: { memberId: number; role: string } | null = null;
    availableRoles = ['Admin', 'CompanyAdmin', 'HRAdmin', 'Sales', 'SalesManager', 'Finance', 'FinanceManager', 'Employee', 'Manager'];

    startEditRole(member: TeamMember) {
        this.editingRole = { memberId: member.id, role: member.role };
    }

    saveRole() {
        if (!this.editingRole) return;

        this.loading = true;
        this.teamService.updateUserRole(
            this.editingRole.memberId,
            this.editingRole.role
        ).subscribe({
            next: () => {
                this.loadMembers();
                this.editingRole = null;
                this.loading = false;
                this.success = 'Role updated successfully!';
                setTimeout(() => this.success = null, 3000);
            },
            error: () => {
                this.error = 'Failed to update role. Please try again.';
                this.loading = false;
            }
        });
    }

    cancelEditRole() {
        this.editingRole = null;
    }

    saveApprover() {
        if (!this.editingApprover) return;

        this.loading = true;
        this.teamService.updateUserApprover(
            this.editingApprover.memberId,
            this.editingApprover.approverId
        ).subscribe({
            next: () => {
                this.loadMembers();
                this.editingApprover = null;
                this.loading = false;
                this.success = 'Approver updated successfully!';
                setTimeout(() => this.success = null, 3000);
            },
            error: () => {
                this.error = 'Failed to update approver.';
                this.loading = false;
            }
        });
    }

    cancelEditApprover() {
        this.editingApprover = null;
    }

    startEditTaskNickName(member: TeamMember) {
        this.editingTaskNickName = { memberId: member.id, taskNickName: member.taskNickName || '' };
    }

    saveTaskNickName() {
        if (!this.editingTaskNickName) return;

        this.loading = true;
        this.teamService.updateUserTaskNickName(
            this.editingTaskNickName.memberId,
            this.editingTaskNickName.taskNickName
        ).subscribe({
            next: () => {
                this.loadMembers();
                this.editingTaskNickName = null;
                this.loading = false;
                this.success = 'Task nickname updated successfully!';
                setTimeout(() => this.success = null, 3000);
            },
            error: () => {
                this.error = 'Failed to update task nickname.';
                this.loading = false;
            }
        });
    }

    cancelEditTaskNickName() {
        this.editingTaskNickName = null;
    }

    getPotentialApprovers(currentMemberId: number): TeamMember[] {
        const member = this.members.find(m => m.id === currentMemberId);
        // Admins can be their own approver
        if (member?.role === 'Admin' || member?.role === 'CompanyAdmin') {
            return this.members;
        }
        return this.members.filter(m => m.id !== currentMemberId);
    }

    getPotentialReviewers(currentMemberId: number): TeamMember[] {
        // Admins should be able to set anyone as reviewer, including the person themselves
        return this.members;
    }

    // Reviewer management
    editingReviewer: { memberId: number; reviewerIds: number[] } | null = null;

    startEditReviewer(member: TeamMember) {
        this.editingReviewer = { memberId: member.id, reviewerIds: [...(member.reviewerIds || [])] };
    }

    saveReviewer() {
        if (!this.editingReviewer) return;

        this.loading = true;
        this.teamService.updateUserReviewers(
            this.editingReviewer.memberId,
            this.editingReviewer.reviewerIds
        ).subscribe({
            next: () => {
                this.loadMembers();
                this.editingReviewer = null;
                this.loading = false;
                this.success = 'Reviewers updated successfully!';
                setTimeout(() => this.success = null, 3000);
            },
            error: () => {
                this.error = 'Failed to update reviewers.';
                this.loading = false;
            }
        });
    }

    cancelEditReviewer() {
        this.editingReviewer = null;
    }

    // Helper for multi-select (add/remove id)
    toggleReviewer(reviewerId: number) {
        if (!this.editingReviewer) return;

        const index = this.editingReviewer.reviewerIds.indexOf(reviewerId);
        if (index > -1) {
            this.editingReviewer.reviewerIds.splice(index, 1);
        } else {
            this.editingReviewer.reviewerIds.push(reviewerId);
        }
    }

    // Leave Types management
    createLeaveType() {
        if (!this.newLeaveTypeName) return;

        this.loading = true;
        this.teamService.createLeaveType({
            name: this.newLeaveTypeName,
            defaultDays: this.newLeaveTypeDefaultDays
        }).subscribe({
            next: (leaveType) => {
                this.leaveTypes.push(leaveType);
                this.newLeaveTypeName = '';
                this.newLeaveTypeDefaultDays = 10;
                this.loading = false;
                this.success = 'Leave type created successfully!';
                this.loadMembers(); // Refresh to show new balances
                setTimeout(() => this.success = null, 3000);
            },
            error: (err) => {
                this.error = typeof err.error === 'string' ? err.error : 'Failed to create leave type.';
                this.loading = false;
            }
        });
    }

    startEditLeaveType(lt: LeaveType) {
        this.editingLeaveType = { id: lt.id, name: lt.name, defaultDays: lt.defaultDays };
    }

    saveLeaveType() {
        if (!this.editingLeaveType) return;

        this.loading = true;
        this.teamService.updateLeaveType(this.editingLeaveType.id, {
            name: this.editingLeaveType.name,
            defaultDays: this.editingLeaveType.defaultDays
        }).subscribe({
            next: () => {
                this.loadLeaveTypes();
                this.editingLeaveType = null;
                this.loading = false;
                this.success = 'Leave type updated successfully!';
                setTimeout(() => this.success = null, 3000);
            },
            error: () => {
                this.error = 'Failed to update leave type.';
                this.loading = false;
            }
        });
    }

    cancelEditLeaveType() {
        this.editingLeaveType = null;
    }

    deleteLeaveType(id: number) {
        if (!confirm('Are you sure you want to delete this leave type?')) return;

        this.loading = true;
        this.teamService.deleteLeaveType(id).subscribe({
            next: () => {
                this.leaveTypes = this.leaveTypes.filter(lt => lt.id !== id);
                this.loading = false;
                this.success = 'Leave type deleted successfully!';
                setTimeout(() => this.success = null, 3000);
            },
            error: () => {
                this.error = 'Failed to delete leave type.';
                this.loading = false;
            }
        });
    }
}
