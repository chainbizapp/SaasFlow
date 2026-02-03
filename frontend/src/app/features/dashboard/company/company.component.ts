import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CompanyService, CompanyDetails, UpdateCompanyRequest } from '../../../core/services/company.service';
import { AuthService } from '../../../core/services/auth.service';
import { environment } from '../../../../environments/environment';
import { DocumentSettingsService, DocumentSetting, DocumentTypeLabel } from '../../../core/services/document-settings.service';

@Component({
    selector: 'app-company',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './company.component.html',
    styleUrls: ['./company.component.css']
})
export class CompanyComponent implements OnInit {
    private companyService = inject(CompanyService);
    private authService = inject(AuthService);
    private docService = inject(DocumentSettingsService);

    company: CompanyDetails | null = null;
    isAdmin = false;
    isEditing = false;
    loading = false;
    error: string | null = null;
    success: string | null = null;

    // Form model
    form: UpdateCompanyRequest = {};

    // Document Settings
    documentSettings: DocumentSetting[] = [];
    settingsForm: DocumentSetting[] = [];
    docLabels = DocumentTypeLabel;
    docTypes = [10, 20, 30, 40, 50, 60];

    // Logo upload
    selectedFile: File | null = null;
    previewUrl: string | null = null;

    // Signature upload
    selectedSignature: File | null = null;
    previewSignatureUrl: string | null = null;

    ngOnInit() {
        const user = this.authService.getUser();
        this.isAdmin = user?.role === 'Admin';
        this.loadCompany();
        if (this.isAdmin) {
            this.loadDocumentSettings();
        }
    }

    loadCompany() {
        this.loading = true;
        this.companyService.getCompanyDetails().subscribe({
            next: (company) => {
                this.company = company;
                this.form = {
                    name: company.name,
                    taxId: company.taxId || '',
                    address: company.address || '',
                    contactName: company.contactName || '',
                    phone: company.phone || '',
                    description: company.description || '',
                    defaultInvoiceNotes: company.defaultInvoiceNotes || '',
                    defaultQuotationTerms: company.defaultQuotationTerms || ''
                };
                this.loading = false;
            },
            error: () => {
                this.error = 'Failed to load company details.';
                this.loading = false;
            }
        });
    }

    loadDocumentSettings() {
        this.docService.getSettings().subscribe({
            next: (settings) => {
                this.documentSettings = settings;
            },
            error: () => {
                console.error('Failed to load document settings');
            }
        });
    }

    startEditing() {
        this.isEditing = true;
        this.settingsForm = JSON.parse(JSON.stringify(this.documentSettings));
    }

    cancelEditing() {
        this.isEditing = false;
        if (this.company) {
            this.form = {
                name: this.company.name,
                taxId: this.company.taxId || '',
                address: this.company.address || '',
                contactName: this.company.contactName || '',
                phone: this.company.phone || '',
                description: this.company.description || '',
                defaultInvoiceNotes: this.company.defaultInvoiceNotes || '',
                defaultQuotationTerms: this.company.defaultQuotationTerms || ''
            };
        }
        this.settingsForm = [];
        this.selectedFile = null;
        this.previewUrl = null;
        this.selectedSignature = null;
        this.previewSignatureUrl = null;
    }

    saveChanges() {
        this.loading = true;
        this.error = null;

        // Save company details
        this.companyService.updateCompanyDetails(this.form).subscribe({
            next: () => {
                // If admin, also save document settings
                if (this.isAdmin && this.settingsForm.length > 0) {
                    this.docService.updateSettings(this.settingsForm).subscribe({
                        next: () => {
                            this.finishSave();
                        },
                        error: (err) => {
                            this.error = 'Company details saved, but failed to update document settings.';
                            this.loading = false;
                        }
                    });
                } else {
                    this.finishSave();
                }
            },
            error: (err) => {
                this.error = typeof err.error === 'string' ? err.error : 'Failed to update company details.';
                this.loading = false;
            }
        });
    }

    private finishSave() {
        this.isEditing = false;
        this.loading = false;
        this.success = 'Settings updated successfully!';
        this.loadCompany();
        this.loadDocumentSettings();
        setTimeout(() => this.success = null, 3000);
    }

    getExampleNumber(setting: DocumentSetting): string {
        const datePart = setting.dateFormat === 'yyyyMM' ? '202602' : (setting.dateFormat === 'yyyy' ? '2026' : '');
        const sep = setting.separator || '';
        const num = '1'.padStart(setting.runningLength, '0');
        return `${setting.prefix}${datePart}${sep}${num}`;
    }

    onFileSelected(event: Event) {
        const input = event.target as HTMLInputElement;
        if (input.files && input.files[0]) {
            this.selectedFile = input.files[0];

            // Create preview
            const reader = new FileReader();
            reader.onload = () => {
                this.previewUrl = reader.result as string;
            };
            reader.readAsDataURL(this.selectedFile);
        }
    }

    uploadLogo() {
        if (!this.selectedFile) return;

        this.loading = true;
        this.error = null;

        this.companyService.uploadLogo(this.selectedFile).subscribe({
            next: () => {
                this.selectedFile = null;
                this.previewUrl = null;
                this.loading = false;
                this.success = 'Logo uploaded successfully!';
                this.loadCompany();
                setTimeout(() => this.success = null, 3000);
            },
            error: (err) => {
                this.error = typeof err.error === 'string' ? err.error : 'Failed to upload logo.';
                this.loading = false;
            }
        });
    }

    deleteLogo() {
        if (!confirm('Are you sure you want to delete the company logo?')) return;

        this.loading = true;
        this.companyService.deleteLogo().subscribe({
            next: () => {
                this.loading = false;
                this.success = 'Logo deleted successfully!';
                this.loadCompany();
                setTimeout(() => this.success = null, 3000);
            },
            error: () => {
                this.error = 'Failed to delete logo.';
                this.loading = false;
            }
        });
    }

    getLogoUrl(): string | null {
        if (!this.company?.logoUrl) return null;
        return `${environment.apiUrl.replace('/api', '')}${this.company.logoUrl}`;
    }

    // Signature logic
    onSignatureSelected(event: Event) {
        const input = event.target as HTMLInputElement;
        if (input.files && input.files[0]) {
            this.selectedSignature = input.files[0];

            // Create preview
            const reader = new FileReader();
            reader.onload = () => {
                this.previewSignatureUrl = reader.result as string;
            };
            reader.readAsDataURL(this.selectedSignature);
        }
    }

    uploadSignature() {
        if (!this.selectedSignature) return;

        this.loading = true;
        this.error = null;

        this.companyService.uploadSignature(this.selectedSignature).subscribe({
            next: () => {
                this.selectedSignature = null;
                this.previewSignatureUrl = null;
                this.loading = false;
                this.success = 'Signature uploaded successfully!';
                this.loadCompany();
                setTimeout(() => this.success = null, 3000);
            },
            error: (err) => {
                this.error = typeof err.error === 'string' ? err.error : 'Failed to upload signature.';
                this.loading = false;
            }
        });
    }

    deleteSignature() {
        if (!confirm('Are you sure you want to delete the company signature?')) return;

        this.loading = true;
        this.companyService.deleteSignature().subscribe({
            next: () => {
                this.loading = false;
                this.success = 'Signature deleted successfully!';
                this.loadCompany();
                setTimeout(() => this.success = null, 3000);
            },
            error: () => {
                this.error = 'Failed to delete signature.';
                this.loading = false;
            }
        });
    }

    getSignatureUrl(): string | null {
        if (!this.company?.signatureUrl) return null;
        return `${environment.apiUrl.replace('/api', '')}${this.company.signatureUrl}`;
    }
}
