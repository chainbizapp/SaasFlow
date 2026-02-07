import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface CVExperience {
    id: number;
    company: string;
    position: string;
    startDate: string;
    endDate?: string;
    location?: string;
    description?: string;
    orderIndex: number;
}

export interface CVSkill {
    id: number;
    category: string;
    name: string;
}

export interface CVEducation {
    id: number;
    institution: string;
    degree: string;
    year?: string;
    orderIndex: number;
}

export interface CVLanguage {
    id: number;
    name: string;
    level: string;
}

export interface EmployeeCV {
    id: number;
    employeeId: number;
    title?: string;
    summary?: string;
    experiences: CVExperience[];
    skills: CVSkill[];
    educations: CVEducation[];
    languages: CVLanguage[];
    // Display fields from Employee
    employeeName?: string;
    email?: string;
    phone?: string;
    location?: string;
}

@Injectable({
    providedIn: 'root'
})
export class CvService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = `${environment.apiUrl}/employees`;

    getCV(employeeId: number): Observable<EmployeeCV> {
        return this.http.get<EmployeeCV>(`${this.apiUrl}/${employeeId}/cv`);
    }

    updateCV(employeeId: number, cv: EmployeeCV): Observable<EmployeeCV> {
        return this.http.put<EmployeeCV>(`${this.apiUrl}/${employeeId}/cv`, cv);
    }

    downloadPdf(employeeId: number): Observable<Blob> {
        return this.http.get(`${this.apiUrl}/${employeeId}/cv/pdf`, { responseType: 'blob' });
    }
}
