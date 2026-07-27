export class WeatherCondition {
  readonly main: string
  readonly description: string
  readonly iconCode: string

  constructor(main: string, description: string, iconCode: string) {
    this.main = main
    this.description = description
    this.iconCode = iconCode
  }
}
