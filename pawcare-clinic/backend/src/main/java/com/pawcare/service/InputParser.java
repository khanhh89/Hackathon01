package com.pawcare.service;

import com.pawcare.exception.ApiException;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.regex.Pattern;

final class InputParser {
  private static final Pattern DATE_PATTERN = Pattern.compile("\\d{4}-\\d{2}-\\d{2}");

  private InputParser() {
  }

  /** Accepts only a real calendar date written as YYYY-MM-DD. */
  static LocalDate date(String raw, String field) {
    if (raw != null && DATE_PATTERN.matcher(raw).matches()) {
      try {
        return LocalDate.parse(raw);
      } catch (DateTimeParseException ex) {
        // e.g. 2026-02-31: falls through to the 400 below
      }
    }
    throw ApiException.badRequest(field + " phải là ngày hợp lệ dạng YYYY-MM-DD");
  }

  static String name(String raw, String field) {
    String value = raw == null ? "" : raw.strip();
    if (value.isEmpty() || value.length() > 100) {
      throw ApiException.badRequest(field + " bắt buộc, tối đa 100 ký tự");
    }
    return value;
  }
}
