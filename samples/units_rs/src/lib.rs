//! units_rs: small Rust helpers used as the PortPilot Rust demo source project.

/// Parses an integer level (surrounding whitespace allowed).
pub fn parse_level(s: &str) -> Result<i64, String> {
    let t = s.trim();
    if t.is_empty() {
        return Err("empty level".to_string());
    }
    t.parse().map_err(|_| format!("bad level: {}", s))
}

/// n-th triangular number; negative input panics.
pub fn triangular(n: i64) -> i64 {
    if n < 0 {
        panic!("negative input: {}", n);
    }
    n * (n + 1) / 2
}

/// Length of the hypotenuse.
pub fn hypot(a: f64, b: f64) -> f64 {
    (a * a + b * b).sqrt()
}

/// A parsed level multiplied by k; k must not be zero.
pub fn scaled(s: &str, k: i64) -> Result<i64, String> {
    let n = parse_level(s)?;
    if k == 0 {
        return Err("zero scale".to_string());
    }
    Ok(n * k)
}

/// Running totals of the input.
pub fn prefix_sums(xs: Vec<i64>) -> Vec<i64> {
    let mut acc = 0;
    xs.iter()
        .map(|x| {
            acc += x;
            acc
        })
        .collect()
}
