module Benchmarks
  # Descriptive statistics over timing samples (nanoseconds). Percentiles only with enough samples.
  module Stats
    P95_MIN_SAMPLES = 20
    P99_MIN_SAMPLES = 100

    def self.describe(samples)
      sorted = samples.compact.sort
      return { "samples" => 0 } if sorted.empty?

      mean = sorted.sum.to_f / sorted.size
      {
        "samples" => sorted.size, "mean_ns" => mean.round, "median_ns" => percentile(sorted, 50),
        "min_ns" => sorted.first, "max_ns" => sorted.last,
        "p95_ns" => sorted.size >= P95_MIN_SAMPLES ? percentile(sorted, 95) : nil,
        "p99_ns" => sorted.size >= P99_MIN_SAMPLES ? percentile(sorted, 99) : nil,
        "throughput_per_s" => mean.positive? ? (1e9 / mean).round(1) : nil
      }
    end

    # Nearest-rank percentile.
    def self.percentile(sorted, pct)
      sorted[[ (pct / 100.0 * sorted.size).ceil - 1, 0 ].max]
    end

    def self.geometric_mean(values)
      values = values.select(&:positive?)
      return nil if values.empty?

      Math.exp(values.sum { |v| Math.log(v) } / values.size)
    end
  end
end
