import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirm = group.get('confirm')?.value;
  return password === confirm ? null : { mismatch: true };
}

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})
export class Register {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  form = this.fb.nonNullable.group(
    {
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirm: ['', Validators.required]
    },
    { validators: passwordsMatch }
  );

  submitted = signal(false);
  error = signal('');

  invalid(name: string): boolean {
    const control = this.form.get(name);
    return !!control && control.invalid && (control.touched || this.submitted());
  }

  mismatch(): boolean {
    const confirm = this.form.get('confirm');
    return this.form.hasError('mismatch') && !!confirm && (confirm.touched || this.submitted());
  }

  async submit() {
    this.submitted.set(true);
    this.error.set('');
    if (this.form.invalid) return;

    const { fullName, email, password } = this.form.getRawValue();
    if (await this.auth.register(fullName, email, password)) {
      this.router.navigate(['/']);
    } else {
      this.error.set('Un compte existe déjà avec cet email.');
    }
  }
}