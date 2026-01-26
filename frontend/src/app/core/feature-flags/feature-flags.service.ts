import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class FeatureFlagService {
    private flags: Record<string, boolean> = {
        'new-leave-ui': true,
        'reports-beta': false,
        'multi-tenancy': true
    };

    /**
     * Check if a feature is enabled
     * @param feature The feature key
     */
    isEnabled(feature: string): boolean {
        // In a real app, this might come from an API endpoint or environment config
        return this.flags[feature] ?? false;
    }

    setFlag(feature: string, isEnabled: boolean) {
        this.flags[feature] = isEnabled;
    }
}
