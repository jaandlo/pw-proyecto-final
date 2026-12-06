import { Component, ChangeDetectionStrategy } from '@angular/core';
import { AuthService } from '@core';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss'],
  standalone: true,
})
export class MainComponent {
  userName = '';
  email = '';
  roleName = '';
  roleId?: number;

  constructor(private readonly authService: AuthService) {
    const session = this.authService.getAuthFromSessionStorage();
    const role = this.authService.getRoleInfoByToken();
    this.userName = session?.nombre ?? '';
    this.email = session?.email ?? '';
    this.roleName = role?.roleName ?? 'Sin rol';
    this.roleId = role?.roleId;
  }
}
