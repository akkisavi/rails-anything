# Reference Ruby ports of samples/units_rs/src/lib.rs (Rust demo).
# Result::Err becomes a raised Err (recorded type "Err"); panics become RuntimeError.
class Err < StandardError; end

module Migrated
  def self.parse_level(s)
    t = s.strip
    raise Err, "empty level" if t.empty?
    raise Err, "bad level: #{s}" unless t.match?(/\A[+-]?\d+\z/) && t.to_i.between?(-2**63, 2**63 - 1)

    t.to_i
  end

  def self.triangular(n)
    raise "negative input: #{n}" if n.negative?

    n * (n + 1) / 2
  end

  def self.hypot(a, b) = Math.sqrt(a.to_f * a + b.to_f * b)

  def self.scaled(s, k)
    n = parse_level(s)
    raise Err, "zero scale" if k.zero?

    n * k
  end

  def self.prefix_sums(xs)
    acc = 0
    xs.map { |x| acc += x }
  end
end
