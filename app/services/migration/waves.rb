require "tsort"

module Migration
  # Orders units into dependency waves: a unit's internal dependencies land in earlier waves,
  # and units in a call cycle (strongly connected component) share one wave and port together.
  class Waves
    include TSort

    def self.call(project) = new(project).assign!

    def initialize(project)
      @units = project.migration_units.to_a
      by_name = @units.group_by(&:name)
      @deps = @units.to_h do |unit|
        names = Array(unit.dependencies&.dig("internal"))
        [ unit, names.flat_map { |n| by_name.fetch(n, []) }.uniq - [ unit ] ]
      end
    end

    def assign!
      wave_of = {}
      # TSort yields components dependencies-first, so every dependency already has a wave.
      each_strongly_connected_component do |component|
        outside = component.flat_map { |u| @deps[u] } - component
        wave = (outside.map { |d| wave_of.fetch(d) }.max || 0) + 1
        component.each { |u| wave_of[u] = wave }
      end
      wave_of.each { |unit, wave| unit.update_column(:wave, wave) if unit.wave != wave }
      wave_of
    end

    private

    def tsort_each_node(&) = @units.each(&)
    def tsort_each_child(unit, &) = @deps.fetch(unit).each(&)
  end
end
