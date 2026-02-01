import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { InvitationService, Invitation } from '../../../core/services/invitation.service';
import { TeamService, TeamMember, LeaveType } from '../../../core/services/team.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
    selector: 'app-team',
    standalone: true,
    imports: [CommonModule, DatePipe, FormsModule, TranslateModule],
    templateUrl: './team.component.html',
    styleUrls: ['./team.component.css']
})
export class TeamComponent implements OnInit {
    private invitationService = inject(InvitationService);
    private teamService = inject(TeamService);
    private authService = inject(AuthService);
    private translate = inject(TranslateService);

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

    // ... (rest of the methods, mostly unchanged until deleteMember)

    loadMembers() {
        this.teamService.getCompanyMembers().subscribe({
            next: (members) => {
                this.members = members;
            },
            error: () => {
                this.error = this.translate.instant('TEAM.MESSAGES.LOAD_MEMBERS_ERROR');
            }
        });
    }

    loadInvitations() {
        this.invitationService.getInvitations().subscribe({
            next: (invitations) => {
                this.invitations = invitations;
            },
            error: () => {
                this.error = this.translate.instant('TEAM.MESSAGES.LOAD_INVITATIONS_ERROR');
            }
        });
    }

    loadLeaveTypes() {
        this.teamService.getLeaveTypes().subscribe({
            next: (leaveTypes) => {
                this.leaveTypes = leaveTypes;
            },
            error: () => {
                this.error = this.translate.instant('TEAM.MESSAGES.LOAD_LEAVE_TYPES_ERROR');
            }
        });
    }

    createInvitation() {
        if (!this.inviteEmail) return;

        // Check for duplicate in existing members
        const duplicateMember = this.members.find(m => m.email.toLowerCase() === this.inviteEmail.toLowerCase());
        if (duplicateMember) {
            this.error = this.translate.instant('TEAM.MESSAGES.MEMBER_EXISTS');
            return;
        }

        // Check for duplicate in active invitations
        const duplicateInvite = this.invitations.find(i => (i.email || '').toLowerCase() === this.inviteEmail.toLowerCase() && !i.isUsed);
        if (duplicateInvite) {
            this.error = this.translate.instant('TEAM.MESSAGES.CREATE_INVITATION_ERROR');
            return;
        }

        this.loading = true;
        this.generatedLink = null;
        this.error = null;
        this.invitationService.createInvitation(this.inviteEmail).subscribe({
            next: (res) => {
                this.generatedLink = res.invitationLink;
                this.invitations.unshift(res.invitation);
                this.loading = false;
                this.inviteEmail = '';
                this.success = this.translate.instant('TEAM.MESSAGES.INVITATION_SENT_SUCCESS');
                setTimeout(() => this.success = null, 3000);
            },
            error: (err) => {
                this.error = typeof err.error === 'string' ? err.error : this.translate.instant('TEAM.MESSAGES.CREATE_INVITATION_ERROR');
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

    // Confirmation Modal State
    confirmModal = {
        isOpen: false,
        title: '',
        message: '',
        type: 'warning' as 'info' | 'success' | 'warning',
        action: () => { }
    };

    openConfirm(title: string, message: string, action: () => void, type: 'info' | 'success' | 'warning' = 'warning') {
        this.confirmModal = {
            isOpen: true,
            title,
            message,
            type,
            action
        };
    }

    onConfirmModal() {
        this.confirmModal.isOpen = false;
        this.confirmModal.action();
    }

    deleteMember(member: TeamMember) {
        this.translate.get('TEAM.MODALS.REMOVE_MEMBER_MSG', { name: member.fullName }).subscribe(msg => {
            this.translate.get('TEAM.MODALS.REMOVE_MEMBER_TITLE').subscribe(title => {
                this.openConfirm(
                    title,
                    msg,
                    () => this.performDeleteMember(member),
                    'warning'
                );
            });
        });
    }

    performDeleteMember(member: TeamMember) {
        this.loading = true;
        this.teamService.deleteMember(member.id).subscribe({
            next: () => {
                this.members = this.members.filter(m => m.id !== member.id);
                this.loading = false;
                this.success = this.translate.instant('TEAM.MESSAGES.REMOVE_MEMBER_SUCCESS', { name: member.fullName });
                setTimeout(() => this.success = null, 3000);
            },
            error: (err) => {
                this.error = typeof err.error === 'string' ? err.error : this.translate.instant('TEAM.MESSAGES.DELETE_MEMBER_ERROR');
                this.loading = false;
            }
        });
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
                this.success = this.translate.instant('TEAM.MESSAGES.UPDATE_BALANCE_SUCCESS');
                setTimeout(() => this.success = null, 3000);
            },
            error: () => {
                this.error = this.translate.instant('TEAM.MESSAGES.UPDATE_BALANCE_ERROR');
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
                this.success = this.translate.instant('TEAM.MESSAGES.UPDATE_ROLE_SUCCESS');
                setTimeout(() => this.success = null, 3000);
            },
            error: () => {
                this.error = this.translate.instant('TEAM.MESSAGES.UPDATE_ROLE_ERROR');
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
                this.success = this.translate.instant('TEAM.MESSAGES.UPDATE_APPROVER_SUCCESS');
                setTimeout(() => this.success = null, 3000);
            },
            error: () => {
                this.error = this.translate.instant('TEAM.MESSAGES.UPDATE_APPROVER_ERROR');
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
                this.success = this.translate.instant('TEAM.MESSAGES.UPDATE_NICKNAME_SUCCESS');
                setTimeout(() => this.success = null, 3000);
            },
            error: () => {
                this.error = this.translate.instant('TEAM.MESSAGES.UPDATE_NICKNAME_ERROR');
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
                this.success = this.translate.instant('TEAM.MESSAGES.UPDATE_REVIEWER_SUCCESS');
                setTimeout(() => this.success = null, 3000);
            },
            error: () => {
                this.error = this.translate.instant('TEAM.MESSAGES.UPDATE_REVIEWER_ERROR');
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
                this.success = this.translate.instant('TEAM.MESSAGES.CREATE_LEAVE_TYPE_SUCCESS');
                this.loadMembers(); // Refresh to show new balances
                setTimeout(() => this.success = null, 3000);
            },
            error: (err) => {
                this.error = typeof err.error === 'string' ? err.error : this.translate.instant('TEAM.MESSAGES.CREATE_LEAVE_TYPE_ERROR');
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
                this.success = this.translate.instant('TEAM.MESSAGES.UPDATE_LEAVE_TYPE_SUCCESS');
                setTimeout(() => this.success = null, 3000);
            },
            error: () => {
                this.error = this.translate.instant('TEAM.MESSAGES.UPDATE_LEAVE_TYPE_ERROR');
                this.loading = false;
            }
        });
    }

    cancelEditLeaveType() {
        this.editingLeaveType = null;
    }

    deleteLeaveType(id: number) {
        this.translate.get('TEAM.MODALS.DELETE_LEAVE_TYPE_MSG').subscribe(msg => {
            if (!confirm(msg)) return;

            this.loading = true;
            this.teamService.deleteLeaveType(id).subscribe({
                next: () => {
                    this.leaveTypes = this.leaveTypes.filter(lt => lt.id !== id);
                    this.loading = false;
                    this.success = this.translate.instant('TEAM.MESSAGES.DELETE_LEAVE_TYPE_SUCCESS');
                    setTimeout(() => this.success = null, 3000);
                },
                error: () => {
                    this.error = this.translate.instant('TEAM.MESSAGES.DELETE_LEAVE_TYPE_ERROR');
                    this.loading = false;
                }
            });
        });
    }
}
