// Geometry helpers: small Swift functions used as the PortPilot Swift demo source project.
import Foundation

enum GeometryError: Error {
    case negativeRadius
    case invalidTriangle
}

/// Area of a circle; a negative radius is an error.
func circleArea(radius: Double) throws -> Double {
    if radius < 0 {
        throw GeometryError.negativeRadius
    }
    return Double.pi * radius * radius
}

/// Length of the hypotenuse of a right triangle.
func hypotenuse(_ a: Double, _ b: Double) -> Double {
    return (a * a + b * b).squareRoot()
}

/// Heron's formula; sides that cannot form a triangle are an error.
func triangleArea(_ a: Double, _ b: Double, _ c: Double) throws -> Double {
    if a + b <= c || a + c <= b || b + c <= a {
        throw GeometryError.invalidTriangle
    }
    let s = (a + b + c) / 2
    return (s * (s - a) * (s - b) * (s - c)).squareRoot()
}

/// Perimeter of a right triangle from its two legs.
func rightTrianglePerimeter(a: Double, b: Double) -> Double {
    return a + b + hypotenuse(a, b)
}

/// Multiplies every element by factor.
func scaled(_ xs: [Int], by factor: Int) -> [Int] {
    return xs.map { $0 * factor }
}
