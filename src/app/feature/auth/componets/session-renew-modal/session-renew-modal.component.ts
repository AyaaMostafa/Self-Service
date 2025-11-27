import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-session-renew-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './session-renew-modal.component.html',
  styleUrls: ['./session-renew-modal.component.css']
})
export class SessionRenewModalComponent {
  @Input() identityNo: string = '';
  @Input() phone: string = '';
  @Output() continue = new EventEmitter<void>();
  @Output() logout = new EventEmitter<void>();

  onContinue() {
    this.continue.emit();
  }

  onLogout() {
    this.logout.emit();
  }
}
