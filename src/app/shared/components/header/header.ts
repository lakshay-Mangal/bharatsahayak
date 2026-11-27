import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Language } from '../../../core/models/scheme.model';
import { LanguageService } from '../../../core/services/language.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  protected readonly lang = inject(LanguageService);
  protected readonly auth = inject(AuthService);
  protected readonly menuOpen = signal(false);

  onLanguageChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as Language;
    this.lang.setLanguage(value);
  }

  toggleMenu(): void {
    this.menuOpen.update(v => !v);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  async logout(): Promise<void> {
    await this.auth.logout();
    this.closeMenu();
  }
}
