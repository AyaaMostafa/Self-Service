import { Component, EventEmitter, Input, Output, OnInit, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-session-renew-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './session-renew-modal.component.html',
  styleUrls: ['./session-renew-modal.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class SessionRenewModalComponent implements OnInit {
  @Input() identityNo: string = '';
  @Input() phone: string = '';
  @Output() continue = new EventEmitter<void>();
  @Output() logout = new EventEmitter<void>();

  ngOnInit(): void {
    console.log('%cSessionRenewModal opened', 'color:#29CAD2; font-size:14px; font-weight:bold;', { identityNo: this.identityNo, phone: this.phone });
  }

  onContinue() {
    console.log('%cUser clicked Continue', 'color:#29CAD2; font-size:12px;');
    this.continue.emit();
  }

  onLogout() {
    console.log('%cUser clicked Logout from Session Modal', 'color:#e74c3c; font-size:12px;');
    this.logout.emit();
  }
}
