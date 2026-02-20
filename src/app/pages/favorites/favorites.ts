import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FavoritesService } from '../../services/favorites.service';
import { MovieService } from '../../services/movie.service';
import { MovieCardComponent } from '../../components/movie-card/movie-card';
import { Movie } from '../../interfaces/movie.interface';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [MovieCardComponent],
  templateUrl: './favorites.html',
  styleUrl: './favorites.css',
})
export class FavoritesComponent implements OnInit {
  private favoritesService = inject(FavoritesService);
  private movieService = inject(MovieService);
  private router = inject(Router);

  isLoading = signal(false);
  hasError = signal(false);

  // Full movie objects resolved from favorite records
  favoriteMovies = signal<Movie[]>([]);

  ngOnInit(): void {
    this.loadFavorites();
  }

  loadFavorites(): void {
    this.isLoading.set(true);
    this.hasError.set(false);

    // Step 1 — get all favorite records from /favorites
    this.favoritesService.getFavorites().subscribe({
      next: (favorites) => {
        if (!favorites.length) {
          this.favoriteMovies.set([]);
          this.isLoading.set(false);
          return;
        }

        // Step 2 — resolve each movie_id to a full Movie object
        const ids = favorites.map((f) => f.movie_id);
        this.movieService.getSimilarMovies(ids).subscribe({
          next: (movies) => {
            this.favoriteMovies.set(movies);
            this.isLoading.set(false);
          },
          error: () => {
            this.hasError.set(true);
            this.isLoading.set(false);
          },
        });
      },
      error: () => {
        this.hasError.set(true);
        this.isLoading.set(false);
      },
    });
  }

  // When heart is toggled on a card — remove that movie from the grid instantly
  onFavoriteToggled(movie: Movie): void {
    this.favoriteMovies.update((current) => current.filter((m) => m.id !== movie.id));
  }
  // go back to home page and browse for more movies
  browsMovies(): void {
    this.router.navigate(['/']);
  }
}
