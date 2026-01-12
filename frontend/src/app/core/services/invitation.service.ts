import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

export interface Invitation {
    id: number;
    token: string;
    companyName?: string;
    createdAt: string;
    expiresAt: string;
    isUsed: boolean;
    createdByUserId: number;
    email?: string;
}

export interface CreateInvitationResponse {
    invitationLink: string;
    invitation: Invitation;
}

@Injectable({
    providedIn: 'root'
})
export class InvitationService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/invitations`;

    createInvitation(email: string): Observable<CreateInvitationResponse> {
        return this.http.post<CreateInvitationResponse>(this.apiUrl, { email });
    }

    getInvitations(): Observable<Invitation[]> {
        return this.http.get<Invitation[]>(this.apiUrl);
    }

    validateInvitation(token: string): Observable<Invitation> {
        return this.http.get<Invitation>(`${this.apiUrl}/${token}/validate`);
    }
}
