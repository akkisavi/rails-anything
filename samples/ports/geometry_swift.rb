# Reference Ruby ports of samples/geometry_swift/Geometry.swift (Swift demo).
# Swift `throw`s become raised Ruby errors: the class is named like the Swift error type and the
# message is the enum case name (what String(describing:) gives).
class GeometryError < StandardError; end

module Migrated
  def self.circleArea(radius)
    raise GeometryError, "negativeRadius" if radius < 0

    Math::PI * radius * radius
  end

  def self.hypotenuse(a, b) = sqrt((a * a) + (b * b))

  def self.triangleArea(a, b, c)
    raise GeometryError, "invalidTriangle" if a + b <= c || a + c <= b || b + c <= a

    s = (a + b + c) / 2
    sqrt(s * (s - a) * (s - b) * (s - c))
  end

  def self.rightTrianglePerimeter(a, b) = a + b + hypotenuse(a, b)

  def self.scaled(xs, factor) = xs.map { |x| x * factor }

  # Swift squareRoot() gives NaN for negatives; Ruby's Math.sqrt would raise.
  def self.sqrt(x) = x < 0 ? Float::NAN : Math.sqrt(x)
end
