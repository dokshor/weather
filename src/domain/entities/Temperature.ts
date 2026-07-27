/**
 * Value object representing a temperature. Canonical storage is Fahrenheit
 * because every value entering the domain already arrives in imperial units
 * from the infrastructure layer; conversions are exposed for completeness.
 */
export class Temperature {
  private readonly valueInFahrenheit: number

  private constructor(valueInFahrenheit: number) {
    this.valueInFahrenheit = valueInFahrenheit
  }

  static fromFahrenheit(value: number): Temperature {
    return new Temperature(value)
  }

  static fromCelsius(value: number): Temperature {
    return new Temperature((value * 9) / 5 + 32)
  }

  get fahrenheit(): number {
    return this.valueInFahrenheit
  }

  get celsius(): number {
    return ((this.valueInFahrenheit - 32) * 5) / 9
  }

  roundedFahrenheit(): number {
    return Math.round(this.valueInFahrenheit)
  }

  roundedCelsius(): number {
    return Math.round(this.celsius)
  }

  equals(other: Temperature): boolean {
    return this.valueInFahrenheit === other.valueInFahrenheit
  }
}
