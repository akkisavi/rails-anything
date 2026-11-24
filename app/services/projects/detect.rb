module Projects
  # Static inventory of a source repository: languages, manifests, package managers, frameworks
  # and dependencies, plus curated Ruby/Rails equivalents. It only READS files (never runs them),
  # skips symlinks and vendored folders, and caps file counts and manifest sizes.
  #
  # Detection is evidence, not support: a detected language is only analyzable/recordable when
  # LanguageAdapters has an adapter for it.
  class Detect
    MAX_FILES = 20_000
    MAX_MANIFEST_BYTES = 1.megabyte
    SKIP_DIRS = %w[.git node_modules vendor dist build out target venv .venv __pycache__ bin obj .gradle .idea
                   .next coverage .build Pods].freeze

    EXTENSIONS = {
      "python" => %w[.py], "javascript" => %w[.js .mjs .cjs .jsx], "typescript" => %w[.ts .tsx .mts],
      "php" => %w[.php], "java" => %w[.java], "csharp" => %w[.cs], "go" => %w[.go], "rust" => %w[.rs],
      "kotlin" => %w[.kt .kts], "swift" => %w[.swift], "ruby" => %w[.rb .rake]
    }.freeze
    LANGUAGE_BY_EXT = EXTENSIONS.flat_map { |lang, exts| exts.map { |e| [ e, lang ] } }.to_h.freeze

    MANIFESTS = {
      "package.json" => %w[npm javascript], "requirements.txt" => %w[pip python], "pyproject.toml" => %w[pip python],
      "Pipfile" => %w[pipenv python], "composer.json" => %w[composer php], "pom.xml" => %w[maven java],
      "build.gradle" => %w[gradle java], "build.gradle.kts" => %w[gradle kotlin], "go.mod" => %w[go-modules go],
      "Cargo.toml" => %w[cargo rust], "Package.swift" => %w[swiftpm swift], "Gemfile" => %w[bundler ruby]
    }.freeze

    # dependency name (exact, lowercased) => framework. Matched only against declared dependencies.
    FRAMEWORKS = {
      "express" => "Express", "@nestjs/core" => "NestJS", "next" => "Next.js", "fastify" => "Fastify",
      "koa" => "Koa", "django" => "Django", "flask" => "Flask", "fastapi" => "FastAPI",
      "laravel/framework" => "Laravel", "symfony/framework-bundle" => "Symfony",
      "spring-boot-starter-web" => "Spring Boot", "spring-boot-starter" => "Spring Boot",
      "jakarta.jakartaee-api" => "Jakarta EE", "microsoft.aspnetcore.app" => "ASP.NET Core",
      "github.com/gin-gonic/gin" => "Gin", "github.com/gofiber/fiber/v2" => "Fiber", "github.com/labstack/echo/v4" => "Echo",
      "axum" => "Axum", "actix-web" => "Actix Web", "rocket" => "Rocket", "io.ktor:ktor-server-core" => "Ktor",
      "ktor-server-core" => "Ktor", "vapor" => "Vapor", "rails" => "Rails", "sinatra" => "Sinatra"
    }.freeze

    # Curated equivalents. Anything not listed is reported as unmapped, never guessed.
    RUBY_EQUIVALENTS = {
      "express" => "Rails routes + controllers", "fastify" => "Rails routes + controllers",
      "@nestjs/core" => "Rails (controllers, service objects)", "django" => "Rails", "flask" => "Rails (or Sinatra)",
      "fastapi" => "Rails API mode", "laravel/framework" => "Rails", "symfony/framework-bundle" => "Rails",
      "spring-boot-starter-web" => "Rails", "github.com/gin-gonic/gin" => "Rails API mode", "axum" => "Rails API mode",
      "actix-web" => "Rails API mode", "vapor" => "Rails", "microsoft.aspnetcore.app" => "Rails",
      "io.ktor:ktor-server-core" => "Rails API mode", "sinatra" => "Rails (or keep Sinatra)", "rocket" => "Rails API mode",
      "koa" => "Rails routes + controllers", "next" => "Rails + Hotwire (server-rendered parts only)",
      "sqlalchemy" => "ActiveRecord", "prisma" => "ActiveRecord", "@prisma/client" => "ActiveRecord",
      "typeorm" => "ActiveRecord", "sequelize" => "ActiveRecord", "mongoose" => "mongoid gem",
      "doctrine/orm" => "ActiveRecord", "gorm.io/gorm" => "ActiveRecord", "diesel" => "ActiveRecord",
      "spring-boot-starter-data-jpa" => "ActiveRecord", "celery" => "ActiveJob (+ solid_queue/sidekiq)",
      "bull" => "ActiveJob", "bullmq" => "ActiveJob", "rq" => "ActiveJob",
      "requests" => "Net::HTTP (stdlib) or faraday gem", "httpx" => "faraday gem", "axios" => "faraday gem",
      "node-fetch" => "Net::HTTP (stdlib)", "guzzlehttp/guzzle" => "faraday gem", "reqwest" => "faraday gem",
      "jsonwebtoken" => "jwt gem", "pyjwt" => "jwt gem", "passport" => "devise / omniauth",
      "bcrypt" => "bcrypt gem (has_secure_password)", "bcryptjs" => "bcrypt gem (has_secure_password)",
      "socket.io" => "ActionCable", "ws" => "ActionCable", "channels" => "ActionCable",
      "jest" => "rspec", "mocha" => "rspec", "pytest" => "rspec", "phpunit/phpunit" => "rspec",
      "dotenv" => "Rails credentials / ENV", "python-dotenv" => "Rails credentials / ENV",
      "pydantic" => "ActiveModel validations", "zod" => "ActiveModel validations", "joi" => "ActiveModel validations",
      "redis" => "redis gem", "ioredis" => "redis gem", "stripe" => "stripe gem", "nodemailer" => "ActionMailer",
      "pandas" => "no direct equivalent (manual)", "numpy" => "numo-narray gem (partial)", "serde" => "JSON (stdlib)",
      "tokio" => "no direct equivalent (Ruby threads/fibers)"
    }.freeze

    def self.call(root) = new(root).call

    def initialize(root)
      @root = Pathname.new(root)
    end

    def call
      files = scan
      languages = files.group_by { |f| LANGUAGE_BY_EXT[f.extname.downcase] }.except(nil).map do |lang, list|
        { "language" => lang, "files" => list.size, "bytes" => list.sum { |f| f.size rescue 0 },
          "adapter" => LanguageAdapters.status(lang) }
      end.sort_by { |l| -l["bytes"] }

      manifests = files.select { |f| MANIFESTS.key?(f.basename.to_s) || f.extname == ".csproj" }
      dependencies = manifests.flat_map { |m| parse_manifest(m) }.uniq { |d| [ d["ecosystem"], d["name"] ] }
      frameworks = dependencies.filter_map do |d|
        name = FRAMEWORKS[d["name"].downcase]
        { "framework" => name, "evidence" => "#{d['name']} in #{d['manifest']}", "ecosystem" => d["ecosystem"] } if name
      end.uniq { |f| f["framework"] }

      {
        "schema" => "portpilot.detect/v1",
        "truncated" => files.size >= MAX_FILES,
        "files_scanned" => files.size,
        "languages" => languages,
        "primary_language" => languages.first&.dig("language"),
        "manifests" => manifests.map { |m| { "path" => rel(m), "package_manager" => manifest_info(m)[0] } },
        "frameworks" => frameworks,
        "dependencies" => dependencies.map do |d|
          d.merge("ruby_equivalent" => RUBY_EQUIVALENTS[d["name"].downcase])
        end
      }
    end

    private

    def rel(path) = path.relative_path_from(@root).to_s

    def scan
      out = []
      stack = [ @root ]
      until stack.empty? || out.size >= MAX_FILES
        dir = stack.pop
        children = begin
          dir.children.sort
        rescue Errno::EACCES, Errno::ENOENT
          next
        end
        children.each do |child|
          next if child.symlink? # never follow links out of the repository
          if child.directory?
            stack << child unless SKIP_DIRS.include?(child.basename.to_s)
          elsif child.file?
            out << child
            break if out.size >= MAX_FILES
          end
        end
      end
      out
    end

    def manifest_info(path)
      path.extname == ".csproj" ? %w[nuget csharp] : MANIFESTS.fetch(path.basename.to_s)
    end

    def read(path)
      return "" if path.size > MAX_MANIFEST_BYTES

      path.read(encoding: "UTF-8", invalid: :replace, undef: :replace)
    end

    def parse_manifest(path)
      ecosystem = manifest_info(path)[0]
      text = read(path)
      names =
        case path.basename.to_s
        when "package.json", "composer.json" then json_deps(text)
        when "requirements.txt" then text.lines.filter_map { |l| l[/\A\s*([A-Za-z0-9_.\-\[\]]+)/, 1]&.sub(/\[.*\]/, "") unless l.strip.start_with?("#", "-") }
        when "pyproject.toml", "Pipfile" then toml_deps(text)
        when "pom.xml" then text.scan(%r{<artifactId>\s*([^<\s]+)\s*</artifactId>}).flatten.drop(1)
        when "build.gradle", "build.gradle.kts" then text.scan(/["']([\w.\-]+):([\w.\-]+)(?::[^"']*)?["']/).map { |g, a| a.start_with?("ktor") ? "#{g}:#{a}" : a }
        when "go.mod" then text.scan(%r{^\s*(?:require\s+)?([a-z0-9.\-]+\.[a-z]+/[\w.\-/]+)\s+v}).flatten
        when "Cargo.toml" then cargo_deps(text)
        when "Package.swift" then text.scan(%r{\.package\(\s*url:\s*"[^"]*/([\w.\-]+?)(?:\.git)?"}).flatten
        when "Gemfile" then text.scan(/^\s*gem\s+["']([\w\-]+)["']/).flatten
        else text.scan(/<PackageReference\s+Include="([^"]+)"/).flatten # .csproj
        end
      names.compact.map(&:strip).reject(&:empty?).uniq.map { |n| { "ecosystem" => ecosystem, "name" => n, "manifest" => rel(path) } }
    end

    def json_deps(text)
      data = JSON.parse(text)
      %w[dependencies devDependencies require require-dev].flat_map { |k| data[k].is_a?(Hash) ? data[k].keys : [] }
        .reject { |n| n == "php" || n.start_with?("ext-") }
    rescue JSON::ParserError
      []
    end

    def toml_deps(text)
      # [project] dependencies = ["fastapi>=0.1", ...] and [tool.poetry.dependencies] / [packages] tables.
      list = text[/dependencies\s*=\s*\[(.*?)\]/m, 1].to_s.scan(/["']([A-Za-z0-9_.\-]+)/).flatten
      tables = text.scan(/^\[(?:tool\.poetry\.(?:dev-)?dependencies|packages|dev-packages)\]\s*\n(.*?)(?=^\[|\z)/m).flatten
      list + tables.flat_map { |t| t.scan(/^\s*([A-Za-z0-9_.\-]+)\s*=/).flatten } - [ "python" ]
    end

    def cargo_deps(text)
      text.scan(/^\[(?:dev-)?dependencies\]\s*\n(.*?)(?=^\[|\z)/m).flatten
          .flat_map { |t| t.scan(/^\s*([A-Za-z0-9_\-]+)\s*=/).flatten }
    end
  end
end
