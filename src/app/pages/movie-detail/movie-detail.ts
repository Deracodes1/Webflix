import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MovieService } from '../../services/movie.service';
import { FavoritesService } from '../../services/favorites.service';
import { MovieCardComponent } from '../../components/movie-card/movie-card';
import { Movie } from '../../interfaces/movie.interface';

@Component({
  selector: 'app-movie-detail',
  standalone: true,
  imports: [CommonModule, MovieCardComponent],
  templateUrl: './movie-detail.html',
  styleUrl: './movie-detail.css',
})
export class MovieDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private movieService = inject(MovieService);
  private favoritesService = inject(FavoritesService);

  movie = signal<Movie | null>(null);
  similarMovies = signal<Movie[]>([]);
  isLoading = signal(false);
  hasError = signal(false);
  isFavorite = signal(false);

  // Expose Math to template for star rounding
  Math = Math;

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      if (id) this.loadMovie(id);
    });
  }

  loadMovie(id: number): void {
    this.isLoading.set(true);
    this.hasError.set(false);

    this.movieService.getMovieById(id).subscribe({
      next: (movie) => {
        this.movie.set(movie);
        this.isFavorite.set(this.favoritesService.isFavorite(movie.id));
        this.isLoading.set(false);
        this.loadSimilarMovies(movie.similar_movie_ids);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      error: () => {
        this.hasError.set(true);
        this.isLoading.set(false);
      },
    });
  }

  loadSimilarMovies(ids: number[]): void {
    if (!ids.length) return;
    this.movieService.getSimilarMovies(ids).subscribe({
      next: (movies) => this.similarMovies.set(movies),
    });
  }

  toggleFavorite(): void {
    const movie = this.movie();
    if (!movie) return;

    if (this.isFavorite()) {
      this.favoritesService.removeFavoriteByMovieId(movie.id).subscribe({
        next: () => this.isFavorite.set(false),
      });
    } else {
      this.favoritesService.addFavorite(movie.id).subscribe({
        next: () => this.isFavorite.set(true),
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/']);
  }
}
