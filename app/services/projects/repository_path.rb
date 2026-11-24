module Projects
  # Resolves a user-supplied repository path to a real directory inside the allowed root.
  # Symlinks are resolved first, so a link pointing outside the root is rejected too.
  module RepositoryPath
    class Invalid < StandardError; end

    def self.root = Rails.configuration.x.portpilot.repo_root

    def self.resolve(value)
      raise Invalid, "can't be blank" if value.blank?
      raise Invalid, "contains invalid characters" if value.include?("\0")

      candidate = Pathname.new(value).absolute? ? Pathname.new(value) : root.join(value)
      real = candidate.realpath
      real_root = root.realpath
      inside = real == real_root || real.to_s.start_with?(real_root.to_s + File::SEPARATOR)
      raise Invalid, "must be inside the allowed repository root" unless inside
      raise Invalid, "is not a directory" unless real.directory?

      real
    rescue Errno::ENOENT, Errno::ENOTDIR, Errno::EACCES
      raise Invalid, "does not exist"
    end

    def self.available
      root.children.select(&:directory?).map { |p| p.relative_path_from(root).to_s }.sort
    end
  end
end
