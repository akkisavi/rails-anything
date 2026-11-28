# Small plain-Ruby helpers used as the PortPilot Ruby demo source project.
module TextUtil
  # @param s [String]
  def self.slugify(s)
    s.downcase.strip.gsub(/[^a-z0-9]+/, "-").gsub(/\A-|-\z/, "")
  end

  # @param s [String]
  # @param n [Integer]
  def self.truncate(s, n)
    raise ArgumentError, "n must be positive" if n <= 0

    s.length <= n ? s : s[0, n] + "..."
  end

  # @param xs [Array]
  def self.mean(xs)
    xs.empty? ? 0.0 : xs.sum.fdiv(xs.length)
  end

  # @param s [String]
  def self.word_count(s)
    s.split.length
  end

  # @param s [String]
  def self.banner(s)
    puts "== #{slugify(s)} =="
    slugify(s).length
  end
end
