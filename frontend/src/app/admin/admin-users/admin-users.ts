import { Component, OnInit, inject } from '@angular/core';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-admin-users',
  imports: [],
  templateUrl: './admin-users.html',
  styleUrl: './admin-users.scss'
})
export class AdminUsers implements OnInit {
  private auth = inject(AuthService);

  get users() {
    return this.auth.list();
  }

  ngOnInit() {
    this.auth.loadUsers();
  }
}