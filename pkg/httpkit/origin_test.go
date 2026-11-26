package httpkit

import (
	"testing"

	"github.com/stretchr/testify/assert"
)

func TestOrigin(t *testing.T) {
	cases := map[string]string{
		"https://lora.md":            "https://lora.md",
		"https://Lora.MD/":           "https://lora.md",
		"https://lora.md:443/path?x": "https://lora.md",
		"HTTP://localhost:80":        "http://localhost",
		"http://localhost:5173":      "http://localhost:5173",
		"https://[::1]":              "https://[::1]",
		"https://[::1]:8443":         "https://[::1]:8443",
		"null":                       "",
		"ftp://lora.md":              "",
		"lora.md":                    "",
		"":                           "",
	}
	for raw, want := range cases {
		assert.Equal(t, want, Origin(raw), raw)
	}
}
