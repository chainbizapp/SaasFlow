namespace LeaveFlow.Core.Enums;

/// <summary>
/// Status of a quotation in the sales workflow
/// </summary>
public enum QuotationStatus
{
    /// <summary>Quotation is being created/edited</summary>
    Draft = 0,
    
    /// <summary>Quotation has been sent to customer</summary>
    Issued = 1,
    
    /// <summary>Customer has accepted the quotation</summary>
    Accepted = 2,
    
    /// <summary>Customer has rejected the quotation</summary>
    Rejected = 3,
    
    /// <summary>Quotation validity period has expired</summary>
    Expired = 4
}

/// <summary>
/// Status of a project in the sales pipeline
/// </summary>
public enum ProjectStatus
{
    /// <summary>Newly created project</summary>
    New = 0,
    
    /// <summary>Work has started</summary>
    InProgress = 1,
    
    /// <summary>Under review/QA</summary>
    Review = 2,
    
    /// <summary>Project completed successfully</summary>
    Completed = 3,
    
    /// <summary>Project temporarily paused</summary>
    OnHold = 4
}

/// <summary>
/// Type of discount applied
/// </summary>
public enum DiscountType
{
    /// <summary>Discount as percentage (e.g., 10%)</summary>
    Percentage = 0,
    
    /// <summary>Discount as fixed amount (e.g., 1000 THB)</summary>
    Amount = 1
}

/// <summary>
/// Type of line item in a quotation
/// </summary>
public enum LineItemType
{
    /// <summary>Service offering</summary>
    Service = 0,
    
    /// <summary>Physical product</summary>
    Product = 1,
    
    /// <summary>Discount line (negative amount)</summary>
    Discount = 2,
    
    /// <summary>Price adjustment</summary>
    Adjustment = 3
}

/// <summary>
/// Type of sales notification
/// </summary>
public enum NotificationType
{
    /// <summary>Follow-up reminder for a customer</summary>
    FollowUp = 0,
    
    /// <summary>Quotation is about to expire</summary>
    QuotationExpiry = 1,
    
    /// <summary>Project milestone approaching</summary>
    ProjectMilestone = 2
}
