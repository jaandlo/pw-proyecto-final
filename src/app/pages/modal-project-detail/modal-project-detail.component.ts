import { Component, Inject, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ProjectsService } from 'app/services/projects/projects.service';
import { UsersService } from 'app/services/users/users.service';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-modal-project-detail',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatDividerModule,
    MatSnackBarModule
  ],
  templateUrl: './modal-project-detail.component.html'
})
export class ModalProjectDetailComponent implements OnInit {
  project: any;
  isAdmin = false;
  availableUsers: any[] = [];
  selectedUserIds: number[] = [];
  hasChanges = false;

  constructor(
    private readonly projectsService: ProjectsService,
    private readonly usersService: UsersService,
    private readonly snackBar: MatSnackBar,
    public dialogRef: MatDialogRef<ModalProjectDetailComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    this.project = this.data.project;
    this.isAdmin = this.data.isAdmin;
    this.loadProjectDetail();
    if (this.isAdmin) {
      this.loadAvailableUsers();
    }
  }

  loadProjectDetail(): void {
    this.projectsService.getProjectById(this.project.id).subscribe({
      next: (res) => {
        this.project = res.data;
      }
    });
  }

  loadAvailableUsers(): void {
    this.usersService.getAllUsers().subscribe({
      next: (res) => {
        const usersList = res.data || [];
        const assignedIds = (this.project?.usuarios || []).map((u: any) => u.id);
        this.availableUsers = usersList.filter((u: any) => !assignedIds.includes(u.id));
      }
    });
  }

  assignSelectedUsers(): void {
    if (!this.selectedUserIds.length) return;

    this.projectsService.associateUsers(this.project.id, this.selectedUserIds).subscribe({
      next: (res) => {
        this.snackBar.open(res.message || 'Usuarios asignados', 'Cerrar', { duration: 3000 });
        this.selectedUserIds = [];
        this.hasChanges = true;
        this.refreshModalData();
      },
      error: (err) => {
        const msg = err.error?.message || 'Error al asignar usuarios';
        this.snackBar.open(msg, 'Cerrar', { duration: 4000 });
      }
    });
  }

  removeUser(userId: number): void {
    this.projectsService.disassociateUser(this.project.id, userId).subscribe({
      next: (res) => {
        this.snackBar.open(res.message || 'Usuario retirado del proyecto', 'Cerrar', { duration: 3000 });
        this.hasChanges = true;
        this.refreshModalData();
      },
      error: (err) => {
        const msg = err.error?.message || 'Error al retirar usuario';
        this.snackBar.open(msg, 'Cerrar', { duration: 4000 });
      }
    });
  }

  private refreshModalData(): void {
    this.projectsService.getProjectById(this.project.id).subscribe({
      next: (res) => {
        this.project = res.data;
        if (this.isAdmin) {
          this.loadAvailableUsers();
        }
      }
    });
  }

  closeModal(): void {
    this.dialogRef.close(this.hasChanges);
  }
}