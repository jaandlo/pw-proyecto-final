import { Component, Inject, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ProjectsService } from 'app/services/projects/projects.service';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-modal-project-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSnackBarModule
  ],
  templateUrl: './modal-project-form.component.html'
})
export class ModalProjectFormComponent implements OnInit {
  projectForm!: FormGroup;
  isEditMode = false;
  isSubmitting = false;

  constructor(
    private readonly fb: FormBuilder,
    private readonly projectsService: ProjectsService,
    private readonly snackBar: MatSnackBar,
    public dialogRef: MatDialogRef<ModalProjectFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    this.isEditMode = !!this.data?.project;
    this.projectForm = this.fb.group({
      nombre: [this.data?.project?.nombre || '', [Validators.required, Validators.minLength(3)]],
      descripcion: [this.data?.project?.descripcion || '', [Validators.required, Validators.minLength(5)]]
    });
  }

  onSubmit(): void {
    if (this.projectForm.invalid) {
      this.projectForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const payload = this.projectForm.value;

    const request$ = this.isEditMode
      ? this.projectsService.updateProject(this.data.project.id, payload)
      : this.projectsService.createProject(payload);

    request$.subscribe({
      next: (res) => {
        this.snackBar.open(res.message || 'Operación exitosa', 'Cerrar', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.isSubmitting = false;
        const msg = err.error?.message || 'Error al guardar el proyecto';
        this.snackBar.open(msg, 'Cerrar', { duration: 4000 });
      }
    });
  }
}