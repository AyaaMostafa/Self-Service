import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { CommonModule } from '@angular/common';
import { FooterComponent } from './shared/components/footer/footer.component';
import { TranslationService } from './core/services/translation.service';
import { SessionRenewModalComponent } from './feature/auth/componets/session-renew-modal/session-renew-modal.component';
import { AuthService } from './core/services/auth.service';


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, NavbarComponent, FooterComponent, SessionRenewModalComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  constructor(private translationService: TranslationService, public authService: AuthService) {
    // Initialize translation service which sets the language and direction
  }

  formatPhone(phone: string): string {
    if (!phone) return '';
    return phone.startsWith('+966') ? '0' + phone.slice(4) : phone;
  }
}
