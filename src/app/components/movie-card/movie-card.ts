import { Component, Input, Output, EventEmitter, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Movie } from '../../interfaces/movie.interface';
import { FavoritesService } from '../../services/favorites.service';

@Component({
  selector: 'app-movie-card',
  imports: [CommonModule],
  templateUrl: './movie-card.html',
  styleUrl: './movie-card.css',
})
export class MovieCardComponent implements OnInit {
  @Input({ required: true }) movie!: Movie;
  @Output() favoriteToggled = new EventEmitter<Movie>();

  private router = inject(Router);
  private favoritesService = inject(FavoritesService);

  isFav = signal(false);

  ngOnInit(): void {
    this.isFav.set(this.favoritesService.isFavorite(this.movie.id));
  }

  navigateToDetails(): void {
    this.router.navigate(['/movie', this.movie.id]);
  }

  toggleFavorite(event: MouseEvent): void {
    // Stop propagation so clicking heart doesn't also navigate to details
    event.stopPropagation();

    if (this.isFav()) {
      this.favoritesService.removeFavoriteByMovieId(this.movie.id).subscribe({
        next: () => {
          this.isFav.set(false);
          this.favoriteToggled.emit(this.movie);
        },
      });
    } else {
      this.favoritesService.addFavorite(this.movie.id).subscribe({
        next: () => {
          this.isFav.set(true);
          this.favoriteToggled.emit(this.movie);
        },
      });
    }
  }
}
