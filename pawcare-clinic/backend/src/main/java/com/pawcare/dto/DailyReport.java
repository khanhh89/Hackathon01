package com.pawcare.dto;

import java.time.LocalDate;

public record DailyReport(
    LocalDate date,
    Occupancy small,
    Occupancy large,
    int completedCount,
    long grossRevenue,
    long totalFee,
    long totalDiscount,
    long finalRevenue) {

  public record Occupancy(long used, long available, int total) {
  }
}
