// Sales module enums (matching backend SalesEnums.cs)

export enum QuotationStatus {
    Draft = 0,
    Issued = 1,
    Accepted = 2,
    Rejected = 3,
    Expired = 4
}

export enum DiscountType {
    Percentage = 0,
    Amount = 1
}

export enum LineItemType {
    Service = 0,
    Product = 1,
    Discount = 2,
    Adjustment = 3
}

export enum ProjectStatus {
    New = 0,
    InProgress = 1,
    Review = 2,
    Completed = 3,
    OnHold = 4
}

export enum NotificationType {
    FollowUpReminder = 0,
    QuotationExpiring = 1,
    ProjectMilestone = 2,
    PaymentDue = 3,
    ContractRenewal = 4
}
