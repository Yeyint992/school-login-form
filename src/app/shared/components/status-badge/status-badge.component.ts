// shared/components/status-badge/status-badge.component.ts
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './status-badge.component.html',
  styleUrls: ['./status-badge.component.css']
})
export class StatusBadgeComponent {
  @Input() status: string = 'pending';
  @Input() size: 'sm' | 'md' | 'lg' = 'md';

  getStatusClass(): string {
    const baseClass = 'status-badge';
    const sizeClass = `size-${this.size}`;
    const statusClass = `status-${this.status.toLowerCase()}`;
    return `${baseClass} ${sizeClass} ${statusClass}`;
  }

  getStatusIcon(): string {
    const icons: Record<string, string> = {
      'pending': '⏳',
      'active': '✓',
      'suspended': '⚠️',
      'approved': '✓',
      'rejected': '✗',
      'verified': '✓',
      'unverified': '⏳'
    };
    return icons[this.status.toLowerCase()] || '•';
  }
}