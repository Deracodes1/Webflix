import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../Environments/environment';
import { Favorite } from '../interfaces/movie.interface';

@Injectable({
  providedIn: 'root',
})
export class FavoritesService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/favorites`;

  // Signal that holds the current list of favorites in memory
  // so components can react to changes without re-fetching
  private favorites = signal<Favorite[]>([]);

  // Expose as readonly to the rest of the app
  readonly favorites$ = this.favorites.asReadonly();

  // Derived signal — set of movie_ids for O(1) lookup in isFavorite()
  private favoriteIds = computed(() => new Set(this.favorites().map((f) => f.movie_id)));

  getFavorites(): Observable<Favorite[]> {
    return this.http
      .get<Favorite[]>(this.baseUrl)
      .pipe(tap((favorites) => this.favorites.set(favorites)));
  }

  addFavorite(movieId: number): Observable<Favorite> {
    const payload = {
      movie_id: movieId,
      added_at: new Date().toISOString(),
    };

    return this.http.post<Favorite>(this.baseUrl, payload).pipe(
      tap((newFavorite) => {
        this.favorites.update((current) => [...current, newFavorite]);
      }),
    );
  }

  removeFavorite(favoriteId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${favoriteId}`).pipe(
      tap(() => {
        this.favorites.update((current) => current.filter((f) => f.id !== favoriteId));
      }),
    );
  }

  // Convenience method to remove by movie_id instead of favorite id
  // Useful when toggling from a movie card where you only have the movie id
  removeFavoriteByMovieId(movieId: number): Observable<void> {
    const favorite = this.favorites().find((f) => f.movie_id === movieId);
    if (!favorite) throw new Error(`No favorite found for movie_id: ${movieId}`);
    return this.removeFavorite(favorite.id);
  }

  // O(1) check using the derived signal — no HTTP call needed
  isFavorite(movieId: number): boolean {
    return this.favoriteIds().has(movieId);
  }

  // Returns the favorite record for a given movie_id if it exists
  getFavoriteByMovieId(movieId: number): Favorite | undefined {
    return this.favorites().find((f) => f.movie_id === movieId);
  }
}
