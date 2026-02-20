export interface RatingBar {
  stars: number;
  percentage: number;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  photo_url: string;
}

export interface Movie {
  id: number;
  title: string;
  tagline: string;
  overview: string;
  synopsis: string;
  poster_url: string;
  backdrop_url: string;
  release_year: number;
  duration: string;
  maturity_rating: string;
  quality: string;
  rating: number;
  review_count: string;
  rating_breakdown: RatingBar[];
  genres: string[];
  director: string;
  writer: string;
  language: string;
  audio: string;
  cast: CastMember[];
  similar_movie_ids: number[];
  is_featured: boolean;
  is_trending: boolean;
  is_recommended: boolean;
}

export interface Favorite {
  id: number;
  movie_id: number;
  added_at: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  avatar_url: string;
}
