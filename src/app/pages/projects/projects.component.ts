import { Component, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { ProjectsService } from 'app/services/projects/projects.service';
import { ModalProjectFormComponent } from 'app/pages/modal-project-form/modal-project-form.component';
import { ModalProjectDetailComponent } from 'app/pages/modal-project-detail/modal-project-detail.component';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import Swal from 'sweetalert2';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-projects',
  standalone: true,
  imports: [
    CommonModule,
    BreadcrumbComponent,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatTooltipModule,
    MatButtonModule,
    MatTableModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatDialogModule
  ],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.scss'
})
export class ProjectsComponent implements OnInit {
  displayedColumns: string[] = ['nombre', 'descripcion', 'fecha_creacion', 'usuarios', 'action'];

  breadscrums = [
    {
      title: 'Gestión de proyectos',
      items: [],
      active: 'Listado'
    }
  ];

  dataSource = new MatTableDataSource<any>([]);
  @ViewChild(MatPaginator) set paginator(p: MatPaginator) {
    if (p) {
      this.dataSource.paginator = p;
    }
  }

  searchForm!: FormGroup;
  allProjects: any[] = [];
  isLoading = false;
  isAdmin = false;

  constructor(
    private readonly fb: FormBuilder,
    private readonly projectsService: ProjectsService,
    private readonly dialog: MatDialog,
    private readonly snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.checkUserRole();
    this.breadscrums[0].title = this.isAdmin ? 'Gestión de proyectos' : 'Mis proyectos';
    this.initSearchFilter();
    this.loadProjects();
  }

  private checkUserRole(): void {
    try {
      const token = sessionStorage.getItem('accessToken') || localStorage.getItem('accessToken') || localStorage.getItem('token');
      if (token) {
        const payload = JSON.parse(atob(token.split('.')[1]));
        this.isAdmin = Number(payload.rol_id) === 1;
        return;
      }
      const currentUser = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser') || '{}');
      this.isAdmin = Number(currentUser.rol_id) === 1;
    } catch {
      this.isAdmin = false;
    }
  }

  private initSearchFilter(): void {
    this.searchForm = this.fb.group({
      nombre: ['']
    });

    this.searchForm.controls['nombre'].valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((value: string) => {
        const term = (value || '').toLowerCase().trim();
        const filtered = this.allProjects.filter((p) =>
          (p.nombre || '').toLowerCase().includes(term) ||
          (p.descripcion || '').toLowerCase().includes(term)
        );
        this.dataSource.data = filtered;
      });
  }

  loadProjects(): void {
    this.isLoading = true;
    this.projectsService.getAllProjects().subscribe({
      next: (res) => {
        this.allProjects = res.data || [];
        this.dataSource.data = this.allProjects;
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        const msg = err.error?.message || 'Error al cargar los proyectos';
        this.snackBar.open(msg, 'Cerrar', { duration: 4000 });
      }
    });
  }

  openCreateModal(): void {
    const dialogRef = this.dialog.open(ModalProjectFormComponent, {
      minWidth: '320px',
      maxWidth: '700px',
      width: '600px',
      disableClose: true,
      data: {}
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadProjects();
      }
    });
  }

  openEditModal(project: any): void {
    const dialogRef = this.dialog.open(ModalProjectFormComponent, {
      minWidth: '320px',
      maxWidth: '700px',
      width: '600px',
      disableClose: true,
      data: { project }
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadProjects();
      }
    });
  }

  openDetailModal(project: any): void {
    const dialogRef = this.dialog.open(ModalProjectDetailComponent, {
      minWidth: '340px',
      maxWidth: '800px',
      width: '680px',
      data: { project, isAdmin: this.isAdmin }
    });

    dialogRef.afterClosed().subscribe((hasChanges) => {
      if (hasChanges) {
        this.loadProjects();
      }
    });
  }

  deleteProject(project: any): void {
    Swal.fire({
      title: '¿Eliminar proyecto?',
      text: `Se eliminará "${project.nombre}" y sus asignaciones. Esta acción no se puede deshacer.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (!result.isConfirmed) return;
      this.projectsService.deleteProject(project.id).subscribe({
        next: (res) => {
          this.snackBar.open(res.message || 'Proyecto eliminado', 'Cerrar', { duration: 3000 });
          this.loadProjects();
        },
        error: (err) => {
          const msg = err.error?.message || 'Error al eliminar el proyecto';
          this.snackBar.open(msg, 'Cerrar', { duration: 4000 });
        }
      });
    });
  }
}