package httpkit

import (
	"net"
	"net/url"
	"strings"
)

// Origin returns the origin of an http or https URL as a browser writes it
// in the Origin header: the scheme and the host in lower case, with no
// default port and no path. It returns "" for any other URL, such as "null".
func Origin(raw string) string {
	u, err := url.Parse(strings.TrimSpace(raw))
	if err != nil || u.Host == "" {
		return ""
	}
	scheme := strings.ToLower(u.Scheme)
	if scheme != "http" && scheme != "https" {
		return ""
	}
	host := strings.ToLower(u.Hostname())
	port := u.Port()
	if (scheme == "http" && port == "80") || (scheme == "https" && port == "443") {
		port = ""
	}
	switch {
	case port != "":
		host = net.JoinHostPort(host, port)
	case strings.Contains(host, ":"):
		// An IPv6 address keeps its brackets.
		host = "[" + host + "]"
	}
	return scheme + "://" + host
}
