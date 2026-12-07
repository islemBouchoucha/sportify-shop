import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirm = group.get('confirm')?.value;
  return password === confirm ? null : { mismatch: true };
}

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './profile.html',
  styleUrl: './profile.scss'
})
export class Profile {
  auth = inject(AuthService);
  private fb = inject(FormBuilder);

  infoForm = this.fb.nonNullable.group({
    fullName: [this.auth.currentUser()?.fullName ?? '', [Validators.required, Validators.minLength(3)]],
    email: [this.auth.currentUser()?.email ?? '', [Validators.required, Validators.email]]
  });

  passForm = this.fb.nonNullable.group(
    {
      current: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirm: ['', Validators.required]
    },
    { validators: passwordsMatch }
  );

  infoSubmitted = signal(false);
  infoMessage = signal('');
  infoError = signal('');

  passSubmitted = signal(false);
  passMessage = signal('');
  passError = signal('');

  invalidInfo(name: string): boolean {
    const control = this.infoForm.get(name);
    return !!control && control.invalid && (control.touched || this.infoSubmitted());
  }

  invalidPass(name: string): boolean {
    const control = this.passForm.get(name);
    return !!control && control.invalid && (control.touched || this.passSubmitted());
  }

  mismatch(): boolean {
    const confirm = this.passForm.get('confirm');
    return this.passForm.hasError('mismatch') && !!confirm && (confirm.touched || this.passSubmitted());
  }

  async saveInfo() {
    this.infoSubmitted.set(true);
    this.infoMessage.set('');
    this.infoError.set('');
    if (this.infoForm.invalid) return;

    const { fullName, email } = this.infoForm.getRawValue();
    if (await this.auth.updateProfile(fullName, email)) {
      this.infoMessage.set('Profil mis \u00e0 jour.');
    } else {
      this.infoError.set('Cet email est d\u00e9j\u00e0 utilis\u00e9 par un autre compte.');
    }
  }

  async savePassword() {
    this.passSubmitted.set(true);
    this.passMessage.set('');
    this.passError.set('');
    if (this.passForm.invalid) return;

    const { current, password } = this.passForm.getRawValue();
    if (await this.auth.changePassword(current, password)) {
      this.passMessage.set('Mot de passe modifi\u00e9.');
      this.passForm.reset();
      this.passSubmitted.set(false);
    } else {
      this.passError.set('Mot de passe actuel incorrect.');
    }
  }
}