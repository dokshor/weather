export interface Coordinates {
  readonly latitude: number
  readonly longitude: number
}

export class City {
  readonly name: string
  readonly country: string
  readonly coordinates: Coordinates

  constructor(name: string, country: string, coordinates: Coordinates) {
    this.name = name
    this.country = country
    this.coordinates = coordinates
  }
}
