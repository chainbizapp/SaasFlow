import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Router } from '@angular/router';

export interface User {
    id: number;
    username: string;
    email: string;
    fullName: string;
    role: string;
    jobTitle?: string;
    employeeId?: number;
}

export interface LoginResponse {
    user: User;
    company: { id: number; name: string };
    // token is no longer exposed to frontend
    requiresEmailVerification?: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private http = inject(HttpClient);
    private router = inject(Router);
    private apiUrl = `${environment.apiUrl}/auth`;

    private userKey = 'auth_user';
    private companyKey = 'auth_company';

    login(credentials: { email: string, password: string }): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials)
            .pipe(tap(response => this.handleAuth(response)));
    }

    checkAuth(): Observable<LoginResponse> {
        return this.http.get<LoginResponse>(`${this.apiUrl}/me`)
            .pipe(tap(response => this.handleAuth(response)));
    }

    register(data: any): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/register`, data)
            .pipe(tap(response => {
                if (!response.requiresEmailVerification) {
                    this.handleAuth(response);
                }
            }));
    }

    registerInvite(data: any): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(`${this.apiUrl}/register-invite`, data)
            .pipe(tap(response => this.handleAuth(response)));
    }

    verifyEmail(token: string): Observable<any> {
        return this.http.get(`${this.apiUrl}/verify-email`, { params: { token } });
    }

    resendVerification(email: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/resend-verification`, { email });
    }

    logout() {
        this.http.post(`${this.apiUrl}/logout`, {}).subscribe(() => {
            localStorage.removeItem(this.userKey);
            localStorage.removeItem(this.companyKey);
            this.router.navigate(['/login']);
        });
    }

    public updateSession(response: LoginResponse) {
        this.handleAuth(response);
    }

    private handleAuth(response: LoginResponse) {
        if (response && response.user) {
            localStorage.setItem(this.userKey, JSON.stringify(response.user));
            if (response.company) {
                localStorage.setItem(this.companyKey, JSON.stringify(response.company));
            }
        }
    }

    // Deprecated for auth purposes, but kept if needed for something else or removed if unused.
    // Ideally we remove it.
    getToken(): string | null {
        return null;
    }

    isAuthenticated(): boolean {
        return !!this.getUser();
    }

    getUser(): User | null {
        const userStr = localStorage.getItem(this.userKey);
        return userStr ? JSON.parse(userStr) : null;
    }

    getCompany(): { id: number; name: string } | null {
        const companyStr = localStorage.getItem(this.companyKey);
        return companyStr ? JSON.parse(companyStr) : null;

    }

    changePassword(currentPassword: string, newPassword: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/change-password`, { currentPassword, newPassword }, { withCredentials: true });
    }
}
