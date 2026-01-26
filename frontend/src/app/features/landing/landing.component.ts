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
      title: 'Smart Leave Management',
      subtitle: 'Effortless Time-off Tracking',
      description: 'Streamline leave requests, approvals, and balance tracking. Empower your workforce with self-service tools and automated workflows.',
      icon: '📝',
      color: 'blue'
    },
    {
      id: 'hr',
      title: 'HR Core',
      subtitle: 'Complete People Operations',
      description: 'Centralize employee data, manage organizational structures, and handle document requirements in one secure place.',
      icon: '👥',
      color: 'indigo'
    },
    {
      id: 'sales',
      title: 'Sales Force',
      subtitle: 'Accelerate Your Growth',
      description: 'Drive revenue with a fully integrated CRM. Manage customers, pipelines, quotations, and product catalogs effortlessly.',
      icon: '🚀',
      color: 'purple'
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
