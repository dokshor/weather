export interface Coordinates {
  readonly latitude: number
  readonly longitude: number
}

export class City {
  readonly name: string
  readonly country: string
  readonly coordinates: Coordinates
  /** State/province, when the source provides one (mainly US results) — used to disambiguate same-named cities. */
  readonly state?: string

  constructor(name: string, country: string, coordinates: Coordinates, state?: string) {
    this.name = name
    this.country = country
    this.coordinates = coordinates
    this.state = state
  }
}
