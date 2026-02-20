import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../Environments/environment';
import { Movie } from '../interfaces/movie.interface';

@Injectable({
  providedIn: 'root',
})
export class MovieService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/movies`;

  getMovies(): Observable<Movie[]> {
    return this.http.get<Movie[]>(this.baseUrl);
  }

  getMovieById(id: number): Observable<Movie> {
    return this.http.get<Movie>(`${this.baseUrl}/${id}`);
  }

  searchMovies(term: string): Observable<Movie[]> {
    const params = new HttpParams().set('title_like', term);
    return this.http.get<Movie[]>(this.baseUrl, { params });
  }

  getFeatured(): Observable<Movie[]> {
    const params = new HttpParams().set('is_featured', true);
    return this.http.get<Movie[]>(this.baseUrl, { params });
  }

  getTrending(): Observable<Movie[]> {
    const params = new HttpParams().set('is_trending', true);
    return this.http.get<Movie[]>(this.baseUrl, { params });
  }

  getRecommended(): Observable<Movie[]> {
    const params = new HttpParams().set('is_recommended', true);
    return this.http.get<Movie[]>(this.baseUrl, { params });
  }

  getSimilarMovies(ids: number[]): Observable<Movie[]> {
    if (!ids.length) return of([]);

    // Fire parallel requests for each id and combine results
    const requests = ids.map((id) => this.getMovieById(id).pipe(catchError(() => of(null))));

    return forkJoin(requests).pipe(map((movies) => movies.filter((m): m is Movie => m !== null)));
  }
}
