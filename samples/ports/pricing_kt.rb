# Reference Ruby port of samples/pricing_kt/Pricing.kt.
# Kotlin/JVM exceptions map to same-named Ruby classes so the recorded raise type matches.
class IllegalArgumentException < StandardError; end

module Migrated
  def self.applyDiscount(price, percent)
    raise IllegalArgumentException, "percent out of range: #{percent}" if percent < 0 || percent > 100

    price * (100 - percent) / 100.0
  end

  def self.total(price, qty, percent) = applyDiscount(price, percent) * qty

  def self.splitUnits(total, parts)
    raise IllegalArgumentException, "parts must be 1..1000" if parts <= 0 || parts > 1000

    base = (total.abs / parts) * (total.negative? ? -1 : 1) # Java integer division truncates toward zero
    rem = total.remainder(parts)
    Array.new(parts) { |i| i < rem ? base + 1 : base }
  end

  def self.average(xs)
    sum = xs.reduce(0.0) { |acc, x| acc + x }
    sum / xs.length # 0.0 / 0 is NaN in IEEE, as in Java
  end

  def self.label(cents)
    abs = cents.abs
    format("%s$%d.%02d", cents.negative? ? "-" : "", abs / 100, abs % 100)
  end
end
