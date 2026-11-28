# Reference Ruby port of samples/invoice_cs/Invoice.cs (C# demo).
# .NET ArgumentException messages carry a " (Parameter 'x')" suffix, reproduced here.
class ArgumentException < StandardError; end

module Migrated
  def self.Tax(amount, rate_percent)
    raise ArgumentException, "amount must not be negative (Parameter 'amount')" if amount < 0

    amount * rate_percent / 100.0
  end

  def self.Total(amount, rate_percent)
    amount + Tax(amount, rate_percent)
  end

  def self.Split(total, parts)
    raise ArgumentException, "parts must be positive (Parameter 'parts')" if parts <= 0
    raise ArgumentException, "parts must be at most 100000 (Parameter 'parts')" if parts > 100_000

    base = total.fdiv(parts).truncate # C# integer division truncates toward zero
    rem = total.remainder(parts)
    Array.new(parts) { |i| base + (i < rem ? 1 : 0) }
  end

  def self.RunningTotals(amounts)
    sum = 0
    amounts.map { |a| sum += a }
  end

  def self.Label(cents)
    n = cents.abs
    format("%s$%d.%02d", cents.negative? ? "-" : "", n / 100, n % 100)
  end
end
