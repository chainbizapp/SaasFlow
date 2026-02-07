import { HttpInterceptorFn } from '@angular/common/http';

export const mockAuthInterceptor: HttpInterceptorFn = (req, next) => {
    // Mock adding a dummy token or simulating credential include
    // Real implementation would handle 401s and refresh tokens
    const clonedRequest = req.clone({
        withCredentials: true // For future usage with HttpOnly cookies
    });

    return next(clonedRequest);
};
