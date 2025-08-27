import { Component } from '@angular/core';
import {
  FormBuilder, FormGroup, Validators, ReactiveFormsModule,
  AbstractControl, ValidationErrors, ValidatorFn
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';

// Material
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';

/* -------- Validadores -------- */

// CURP oficial
const CURP_REGEX =
/^[A-Z]{1}[AEIOU]{1}[A-Z]{2}\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])[HM][A-Z]{2}[B-DF-HJ-NP-TV-Z]{3}[A-Z0-9]\d$/;

// Fuerza de contraseña
const passwordStrengthValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const v: string = control.value || '';
  if (!v) return null;

  const hasMin = v.length >= 8;
  const hasLower = /[a-z]/.test(v);
  const hasUpper = /[A-Z]/.test(v);
  const hasDigit = /\d/.test(v);
  const hasSymbol = /[^A-Za-z0-9]/.test(v);

  return hasMin && hasLower && hasUpper && hasDigit && hasSymbol
    ? null
    : { passwordStrength: { hasMin, hasLower, hasUpper, hasDigit, hasSymbol } };
};

// Coincidencia
const matchPasswordsValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const pass = group.get('contrasena')?.value;
  const conf = group.get('confirmarContrasena')?.value;
  if (!pass || !conf) return null;
  return pass === conf ? null : { passwordsDontMatch: true };
};

@Component({
  standalone: true,
  selector: 'app-crearcuenta',
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    MatFormFieldModule, MatInputModule, MatIconModule, MatButtonModule,
    MatSelectModule, MatOptionModule, MatProgressBarModule
  ],
  templateUrl: './crearcuenta.component.html',
  styleUrls: ['./crearcuenta.component.css']
})
export class CrearcuentaComponent {
  registerForm: FormGroup;
  hidePass = true;
  hidePass2 = true;
  submitting = false;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router
  ) {
    this.registerForm = this.fb.group(
      {
        role: ['', [Validators.required]],
        curp: ['', [
          Validators.required,
          Validators.minLength(18),
          Validators.maxLength(18),
          Validators.pattern(CURP_REGEX)
        ]],
        contrasena: ['', [Validators.required, passwordStrengthValidator]],
        confirmarContrasena: ['', [Validators.required]]
      },
      { validators: matchPasswordsValidator }
    );

    // Forzar mayúsculas en CURP
    this.curpCtrl.valueChanges.subscribe(v => {
      if (v && v !== v.toUpperCase()) {
        this.curpCtrl.setValue(v.toUpperCase(), { emitEvent: false });
      }
    });
  }

  /* Getters */
  get roleCtrl() { return this.registerForm.get('role') as AbstractControl; }
  get curpCtrl() { return this.registerForm.get('curp') as AbstractControl; }
  get passCtrl() { return this.registerForm.get('contrasena') as AbstractControl; }
  get confirmCtrl() { return this.registerForm.get('confirmarContrasena') as AbstractControl; }

  // Estado de reglas (para chips y barra)
  get passVal(): string { return (this.passCtrl.value || '') as string; }
  get passHasMin() { return this.passVal.length >= 8; }
  get passHasLower() { return /[a-z]/.test(this.passVal); }
  get passHasUpper() { return /[A-Z]/.test(this.passVal); }
  get passHasDigit() { return /\d/.test(this.passVal); }
  get passHasSymbol() { return /[^A-Za-z0-9]/.test(this.passVal); }
  get passScore(): number {
    return [this.passHasMin, this.passHasLower, this.passHasUpper, this.passHasDigit, this.passHasSymbol]
      .reduce((acc, ok) => acc + (ok ? 1 : 0), 0);
  }
  get passStrengthLabel(): 'Débil' | 'Media' | 'Fuerte' | '' {
    if (!this.passVal) return '';
    if (this.passScore <= 2) return 'Débil';
    if (this.passScore === 3 || this.passScore === 4) return 'Media';
    return 'Fuerte';
  }
  get passBarColor(): 'warn' | 'accent' | 'primary' {
    if (this.passScore <= 2) return 'warn';
    if (this.passScore <= 4) return 'accent';
    return 'primary';
  }
  get passwordsMatch() {
    return this.passCtrl.value && this.confirmCtrl.value && this.passCtrl.value === this.confirmCtrl.value;
  }

  onRegister() {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }
    this.submitting = true;
    const { role, curp, contrasena } = this.registerForm.value;

    this.http.post('http://127.0.0.1:8000/api/registro', { role, curp, contrasena })
      .subscribe({
        next: () => {
          this.submitting = false;
          alert('✅ Cuenta creada exitosamente');
          this.router.navigate(['/login']);
        },
        error: (err) => {
          console.error(err);
          this.submitting = false;
          alert('❌ Error al crear cuenta');
        }
      });
  }
}
