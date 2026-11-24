# Reference Ruby ports of samples/money_go/money.go (Go demo).
# Go `error` returns become raised RuntimeErrors carrying the same message; panics become RuntimeError too.
module Migrated
  def self.ParseAmount(s)
    s = s.strip.delete_prefix("$")
    raise "empty amount" if s.empty?

    whole, frac = s.split(".", 2)
    raise "too many decimals: #{s.inspect}" if frac && frac.length > 2

    digits = whole.to_s + (frac || "").ljust(2, "0")
    raise "not a number: #{s.inspect}" unless digits.match?(/\A[+-]?\d+\z/) && digits.to_i.abs < 2**63

    digits.to_i
  end

  def self.Split(total, parts)
    raise "parts must be positive" if parts <= 0

    base = total.fdiv(parts).truncate # Go integer division truncates toward zero
    rem = total.remainder(parts)
    Array.new(parts) { |i| i < rem ? base + 1 : base }
  end

  def self.Average(xs)
    sum = xs.reduce(0.0) { |acc, x| acc + x }
    xs.empty? ? Float::NAN : sum / xs.length
  end

  def self.Format(cents)
    sign = cents.negative? ? "-" : ""
    cents = cents.abs
    whole = (cents / 100).to_s.reverse.scan(/\d{1,3}/).join(",").reverse
    format("%s$%s.%02d", sign, whole, cents % 100)
  end

  def self.group(n) = n.to_s.reverse.scan(/\d{1,3}/).join(",").reverse
end
