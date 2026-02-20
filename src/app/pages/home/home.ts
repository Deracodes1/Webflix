import { Component, OnInit, OnDestroy, inject, signal, computed } from '@angular/core';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  debounceTime,
  distinctUntilChanged,
  switchMap,
  catchError,
  tap,
  startWith,
} from 'rxjs/operators';
import { of } from 'rxjs';
import { MovieService } from '../../services/movie.service';
import { FavoritesService } from '../../services/favorites.service';
import { MovieCardComponent } from '../../components/movie-card/movie-card';
import { Movie } from '../../interfaces/movie.interface';
import { FooterComponent } from '../../components/footer/footer';
import { NavbarComponent } from '../../components/nav-bar/nav-bar';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [ReactiveFormsModule, MovieCardComponent, FooterComponent, NavbarComponent],
  templateUrl: 'home.html',
  styleUrl: 'home.css',
})
export class HomeComponent implements OnInit, OnDestroy {
  private movieService = inject(MovieService);
  private favoritesService = inject(FavoritesService);
  private router = inject(Router);

  searchControl = new FormControl('');

  // Source of truth — all movies fetched on init
  private allMovies = signal<Movie[]>([]);

  // UI state
  isLoading = signal(false);
  hasError = signal(false);

  // Whether a search term is currently active
  isSearchActive = signal(false);

  // ── RxJS pipeline ──────────────────────────────────────────────────────────
  // valueChanges starts with '' so displayedMovies has an initial value
  // debounceTime — waits 400ms after user stops typing
  // distinctUntilChanged — ignores emissions if term hasn't changed
  // tap — sets isSearchActive flag for template switching
  // switchMap — cancels previous in-flight request if user types again
  // catchError inside switchMap — scoped per request, stream stays alive
  private searchResults$ = this.searchControl.valueChanges.pipe(
    startWith(''),
    debounceTime(400),
    distinctUntilChanged(),
    tap((term) => {
      this.isSearchActive.set(!!term?.trim());
      this.hasError.set(false);
      if (term?.trim()) this.isLoading.set(true);
    }),
    switchMap((term) => {
      // Empty term — return cached list, skip API call
      if (!term?.trim()) return of(this.allMovies());

      return this.movieService.searchMovies(term).pipe(
        tap(() => this.isLoading.set(false)),
        catchError(() => {
          this.hasError.set(true);
          this.isLoading.set(false);
          return of([]);
        }),
      );
    }),
  );

  // Bridge Observable → Signal for template reactivity
  displayedMovies = toSignal(this.searchResults$, { initialValue: [] });

  // Derived signals from allMovies for the default home sections
  featuredMovie = computed(() => this.allMovies().find((m) => m.is_featured) ?? null);
  trendingMovies = computed(() => this.allMovies().filter((m) => m.is_trending));
  recommendedMovies = computed(() => this.allMovies().filter((m) => m.is_recommended));

  ngOnInit(): void {
    this.loadMovies();
    this.favoritesService.getFavorites().subscribe();
  }

  ngOnDestroy(): void {}

  loadMovies(): void {
    this.isLoading.set(true);
    this.hasError.set(false);

    this.movieService.getMovies().subscribe({
      next: (movies) => {
        this.allMovies.set(movies);
        this.isLoading.set(false);
      },
      error: () => {
        this.hasError.set(true);
        this.isLoading.set(false);
      },
    });
  }

  retryLoad(): void {
    this.loadMovies();
  }

  clearSearch(): void {
    this.searchControl.setValue('');
  }

  navigateToDetails(id: number): void {
    this.router.navigate(['/movie', id]);
  }
}
