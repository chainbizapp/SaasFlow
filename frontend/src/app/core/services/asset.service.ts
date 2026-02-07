import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AssetAssignment {
    id: number;
    employeeId: number;
    employeeName?: string;
    assetName: string;
    serialNumber?: string;
    assetId?: string;
    assignedDate: string;
    returnDate?: string;
    status: string;
    returnedCondition?: string;
    assignedByName?: string;
}

export interface AssignAssetRequest {
    employeeId: number;
    assetName: string;
    serialNumber?: string;
    assetId?: string;
    assignedDate: string;
}

export interface ReturnAssetRequest {
    returnDate: string;
    returnedCondition?: string;
    status: string;
}

@Injectable({
    providedIn: 'root'
})
export class AssetService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = `${environment.apiUrl}/hr/assets`;

    getAll(status?: string): Observable<AssetAssignment[]> {
        let params = new HttpParams();
        if (status) params = params.set('status', status);
        return this.http.get<AssetAssignment[]>(this.baseUrl, { params });
    }

    getByEmployee(employeeId: number): Observable<AssetAssignment[]> {
        return this.http.get<AssetAssignment[]>(`${this.baseUrl}/employee/${employeeId}`);
    }

    assign(request: AssignAssetRequest): Observable<AssetAssignment> {
        return this.http.post<AssetAssignment>(this.baseUrl, request);
    }

    returnAsset(id: number, request: ReturnAssetRequest): Observable<AssetAssignment> {
        return this.http.post<AssetAssignment>(`${this.baseUrl}/${id}/return`, request);
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/${id}`);
    }
}
