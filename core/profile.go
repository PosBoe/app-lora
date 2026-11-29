package core

import (
	"context"
	"regexp"
	"strings"
	"unicode/utf8"
)

// profileNameMaxRunes is the longest first name or last name.
const profileNameMaxRunes = 100

// profileEmailMaxRunes is the longest email, as RFC 5321 limits a path.
const profileEmailMaxRunes = 254

// phonePrefix is the country code of Moldova. Every stored phone starts with
// it.
const phonePrefix = "+373"

// profile is the contact data of a user. A nil field is not filled in yet.
type profile struct {
	FirstName *string
	LastName  *string
	Email     *string
	Phone     *string
}

// complete reports whether every field of p is filled in.
func (p profile) complete() bool {
	return p.FirstName != nil && p.LastName != nil && p.Email != nil && p.Phone != nil
}

// profileInput is a profile change that a user sends.
type profileInput struct {
	FirstName string
	LastName  string
	Email     string
	Phone     string
	Language  string
}

var (
	emailPattern = regexp.MustCompile(`^[^\s@]+@[^\s@]+\.[^\s@]+$`)
	// phoneLocalPattern is the 8 digits after the country code.
	phoneLocalPattern = regexp.MustCompile(`^[0-9]{8}$`)
)

// normalize trims the fields of in, writes the phone as +373 and 8 digits,
// and checks the profile rules. It changes in.
func (in *profileInput) normalize() error {
	in.FirstName = strings.TrimSpace(in.FirstName)
	in.LastName = strings.TrimSpace(in.LastName)
	in.Email = strings.TrimSpace(in.Email)
	in.Phone = normalizePhone(in.Phone)

	switch {
	case in.FirstName == "":
		return errFirstNameRequired
	case in.LastName == "":
		return errLastNameRequired
	case utf8.RuneCountInString(in.FirstName) > profileNameMaxRunes,
		utf8.RuneCountInString(in.LastName) > profileNameMaxRunes:
		return errProfileNameTooLong
	case utf8.RuneCountInString(in.Email) > profileEmailMaxRunes || !emailPattern.MatchString(in.Email):
		return errEmailInvalid
	case !strings.HasPrefix(in.Phone, phonePrefix) ||
		!phoneLocalPattern.MatchString(strings.TrimPrefix(in.Phone, phonePrefix)):
		return errPhoneInvalid
	case in.Language != "ro" && in.Language != "ru":
		return errLanguageInvalid
	}
	return nil
}

// normalizePhone removes spaces, dashes, and brackets from a phone number.
func normalizePhone(phone string) string {
	return strings.Map(func(r rune) rune {
		switch r {
		case ' ', '-', '(', ')':
			return -1
		}
		return r
	}, phone)
}

// updateProfile checks and stores the profile and the UI language of p. It
// returns the user as the frontend sees it after the change.
func (s *authService) updateProfile(ctx context.Context, p *principal, in profileInput) (currentUser, error) {
	if err := in.normalize(); err != nil {
		return currentUser{}, err
	}
	if err := s.users.setProfile(ctx, p.ID, in); err != nil {
		return currentUser{}, err
	}
	next := p.currentUser
	next.Language = in.Language
	next.Profile = profile{FirstName: &in.FirstName, LastName: &in.LastName, Email: &in.Email, Phone: &in.Phone}
	return next, nil
}
