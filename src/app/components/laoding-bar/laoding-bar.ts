import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoadingService } from '../../services/loading.service';

@Component({
  selector: 'app-loading-bar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './laoding-bar.html',
  styleUrl: './laoding-bar.css',
})
export class LoadingBarComponent {
  loadingService = inject(LoadingService);
}
