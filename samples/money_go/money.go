// Package money: small Go helpers used as the PortPilot Go demo source project.
package money

import (
	"errors"
	"fmt"
	"strconv"
	"strings"
)

// ParseAmount turns "12.50" or "$3" into cents. It returns an error for bad input.
func ParseAmount(s string) (int, error) {
	s = strings.TrimPrefix(strings.TrimSpace(s), "$")
	if s == "" {
		return 0, errors.New("empty amount")
	}
	whole, frac, found := strings.Cut(s, ".")
	if found && len(frac) > 2 {
		return 0, fmt.Errorf("too many decimals: %q", s)
	}
	for len(frac) < 2 {
		frac += "0"
	}
	n, err := strconv.Atoi(whole + frac)
	if err != nil {
		return 0, fmt.Errorf("not a number: %q", s)
	}
	return n, nil
}

// Split divides total cents into parts as evenly as possible; earlier parts get the remainder.
func Split(total int, parts int) []int {
	if parts <= 0 {
		panic("parts must be positive")
	}
	out := make([]int, parts)
	for i := range out {
		out[i] = total / parts
		if i < total%parts {
			out[i]++
		}
	}
	return out
}

// Average of the values; empty input gives NaN.
func Average(xs []float64) float64 {
	sum := 0.0
	for _, x := range xs {
		sum += x
	}
	return sum / float64(len(xs))
}

// Format prints cents as "$1,234.56".
func Format(cents int) string {
	sign := ""
	if cents < 0 {
		sign, cents = "-", -cents
	}
	return fmt.Sprintf("%s$%s.%02d", sign, group(cents/100), cents%100)
}

func group(n int) string {
	s := strconv.Itoa(n)
	for i := len(s) - 3; i > 0; i -= 3 {
		s = s[:i] + "," + s[i:]
	}
	return s
}
