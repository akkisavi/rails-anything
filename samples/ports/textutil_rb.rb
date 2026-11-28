# Reference Ruby ports of samples/textutil_rb/textutil.rb (Ruby demo).
module Migrated
  def self.slugify(s)
    s.downcase.strip.gsub(/[^a-z0-9]+/, "-").gsub(/\A-|-\z/, "")
  end

  def self.truncate(s, n)
    raise ArgumentError, "n must be positive" if n <= 0

    s.length <= n ? s : s[0, n] + "..."
  end

  def self.mean(xs)
    xs.empty? ? 0.0 : xs.sum.fdiv(xs.length)
  end

  def self.word_count(s)
    s.split.length
  end

  def self.banner(s)
    puts "== #{slugify(s)} =="
    slugify(s).length
  end
end
