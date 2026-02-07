import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.css'
})
export class LandingComponent {
  modules = [
    {
      id: 'leave',
      title: 'Smart Leave',
      subtitle: 'Effortless Time-off Tracking',
      description: 'Streamline leave requests, approvals, and balance tracking with automated workflows and self-service tools.',
      icon: 'leave',
      color: 'blue'
    },
    {
      id: 'hr',
      title: 'HR Core',
      subtitle: 'People Operations',
      description: 'Centralize employee data, manage organizational structures, and handle document requirements securely.',
      icon: 'hr',
      color: 'indigo'
    },
    {
      id: 'sales',
      title: 'Sales CRM',
      subtitle: 'Pipeline & Growth',
      description: 'Drive revenue with integrated CRM. Manage customers, quotations, and product catalogs to close deals faster.',
      icon: 'sales',
      color: 'purple'
    },
    {
      id: 'finance',
      title: 'Finance & Accounting',
      subtitle: 'Complete Financial Control',
      description: 'Manage invoices, bills, receipts, and general ledger. maintain financial health with comprehensive reporting.',
      icon: 'finance',
      color: 'emerald'
    }
  ];

  testimonials = [
    {
      name: 'คุณสมชาย',
      role: 'CEO, บริษัท ABC',
      content: 'ใช้งานง่ายมาก ลดเวลาจัดการเรื่องลาพนักงานได้เยอะเลย',
      avatar: '👨‍💼'
    },
    {
      name: 'คุณสมหญิง',
      role: 'HR Manager, บริษัท XYZ',
      content: 'ประหยัดเวลาทำรายงาน ระบบทำให้เองหมดเลย',
      avatar: '👩‍💼'
    }
  ];
}
