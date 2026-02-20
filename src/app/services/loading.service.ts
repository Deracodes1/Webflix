import { Injectable, signal, computed } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class LoadingService {
  // Counter instead of boolean — handles multiple concurrent requests
  // without flipping off too early when one finishes before another
  private requestCount = signal(0);

  // Public — true only when at least one request is in flight
  readonly isLoading = computed(() => this.requestCount() > 0);

  show(): void {
    this.requestCount.update((c) => c + 1);
  }

  hide(): void {
    this.requestCount.update((c) => Math.max(0, c - 1));
  }
}
