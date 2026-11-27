import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { LanguageService } from '../../core/services/language.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  protected readonly auth = inject(AuthService);
  protected readonly lang = inject(LanguageService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly isSignUp = signal(false);
  protected readonly name = signal('');
  protected readonly email = signal('');
  protected readonly password = signal('');

  toggleMode(): void {
    this.isSignUp.update(v => !v);
    this.auth.clearError();
  }

  private getReturnUrl(): string {
    const url = this.route.snapshot.queryParamMap.get('returnUrl');
    return url && url.startsWith('/') ? url : '/eligibility';
  }

  async onSubmit(): Promise<void> {
    const emailVal = this.email().trim();
    const passVal = this.password();
    if (!emailVal || !passVal) return;

    const ok = this.isSignUp()
      ? await this.auth.signUpWithEmail(emailVal, passVal, this.name().trim() || undefined)
      : await this.auth.signInWithEmail(emailVal, passVal);

    if (ok) {
      await this.router.navigateByUrl(this.getReturnUrl());
    }
  }

  async onGoogleSignIn(): Promise<void> {
    const ok = await this.auth.signInWithGoogle();
    if (ok) {
      await this.router.navigateByUrl(this.getReturnUrl());
    }
  }

  async onGuestSignIn(): Promise<void> {
    const ok = await this.auth.signInAsGuest();
    if (ok) {
      await this.router.navigateByUrl(this.getReturnUrl());
    }
  }
}
