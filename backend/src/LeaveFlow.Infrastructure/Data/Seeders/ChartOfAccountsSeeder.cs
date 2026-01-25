using LeaveFlow.Core.Entities.Finance;
using LeaveFlow.Core.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace LeaveFlow.Infrastructure.Data.Seeders;

public class ChartOfAccountsSeeder
{
    private readonly AppDbContext _context;
    private readonly ILogger<ChartOfAccountsSeeder> _logger;

    public ChartOfAccountsSeeder(AppDbContext context, ILogger<ChartOfAccountsSeeder> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task SeedAsync(int companyId)
    {
        // Check if accounts exist for this company
        if (await _context.Accounts.AnyAsync(a => a.CompanyId == companyId))
        {
            return;
        }

        _logger.LogInformation("Seeding default Chart of Accounts for Company {CompanyId}", companyId);

        var accounts = new List<Account>
        {
            // Assets (1000-1999)
            new() { CompanyId = companyId, Code = "1100", Name = "Cash and Cash Equivalents", NameTh = "เงินสดและรายการเทียบเท่าเงินสด", AccountType = AccountType.Asset, IsSystemAccount = true },
            new() { CompanyId = companyId, Code = "1200", Name = "Accounts Receivable", NameTh = "ลูกหนี้การค้า", AccountType = AccountType.Asset, IsSystemAccount = true },
            new() { CompanyId = companyId, Code = "1300", Name = "Inventory", NameTh = "สินค้าคงเหลือ", AccountType = AccountType.Asset },
            new() { CompanyId = companyId, Code = "1400", Name = "Input VAT", NameTh = "ภาษีซื้อ", AccountType = AccountType.Asset, IsSystemAccount = true },
            new() { CompanyId = companyId, Code = "1800", Name = "Fixed Assets", NameTh = "สินทรัพย์ถาวร", AccountType = AccountType.Asset },

            // Liabilities (2000-2999)
            new() { CompanyId = companyId, Code = "2100", Name = "Accounts Payable", NameTh = "เจ้าหนี้การค้า", AccountType = AccountType.Liability, IsSystemAccount = true },
            new() { CompanyId = companyId, Code = "2200", Name = "Output VAT", NameTh = "ภาษีขาย", AccountType = AccountType.Liability, IsSystemAccount = true },
            new() { CompanyId = companyId, Code = "2300", Name = "Withholding Tax Payable", NameTh = "ภาษีหัก ณ ที่จ่ายค้างจ่าย", AccountType = AccountType.Liability, IsSystemAccount = true },
            new() { CompanyId = companyId, Code = "2400", Name = "Accrued Expenses", NameTh = "ค่าใช้จ่ายค้างจ่าย", AccountType = AccountType.Liability },

            // Equity (3000-3999)
            new() { CompanyId = companyId, Code = "3100", Name = "Capital Stock", NameTh = "ทุนจดทะเบียน", AccountType = AccountType.Equity },
            new() { CompanyId = companyId, Code = "3200", Name = "Retained Earnings", NameTh = "กำไรสะสม", AccountType = AccountType.Equity, IsSystemAccount = true },

            // Revenue (4000-4999)
            new() { CompanyId = companyId, Code = "4100", Name = "Sales Revenue", NameTh = "รายได้จากการขาย", AccountType = AccountType.Revenue, IsSystemAccount = true },
            new() { CompanyId = companyId, Code = "4200", Name = "Service Revenue", NameTh = "รายได้จากการบริการ", AccountType = AccountType.Revenue },
            new() { CompanyId = companyId, Code = "4800", Name = "Other Income", NameTh = "รายได้อื่น", AccountType = AccountType.Revenue },

            // Expenses (5000-5999)
            new() { CompanyId = companyId, Code = "5100", Name = "Cost of Goods Sold", NameTh = "ต้นทุนขาย", AccountType = AccountType.Expense, IsSystemAccount = true },
            new() { CompanyId = companyId, Code = "5200", Name = "Salary and Wages", NameTh = "เงินเดือนและค่าจ้าง", AccountType = AccountType.Expense },
            new() { CompanyId = companyId, Code = "5300", Name = "Rent Expense", NameTh = "ค่าเช่า", AccountType = AccountType.Expense },
            new() { CompanyId = companyId, Code = "5400", Name = "Utilities Expense", NameTh = "ค่าน้ำค่าไฟ", AccountType = AccountType.Expense },
            new() { CompanyId = companyId, Code = "5500", Name = "Office Supplies", NameTh = "วัสดุสิ้นเปลือง", AccountType = AccountType.Expense },
            new() { CompanyId = companyId, Code = "5600", Name = "Travel Expense", NameTh = "ค่าเดินทาง", AccountType = AccountType.Expense },
            new() { CompanyId = companyId, Code = "5900", Name = "Tax Expense", NameTh = "ค่าใช้จ่ายภาษี", AccountType = AccountType.Expense }
        };

        _context.Accounts.AddRange(accounts);
        await _context.SaveChangesAsync();
    }
}
