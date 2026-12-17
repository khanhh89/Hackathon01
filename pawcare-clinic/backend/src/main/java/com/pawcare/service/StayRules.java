package com.pawcare.service;

/** Money rules in integer VND, free of framework code so they can be tested with plain javac. */
public final class StayRules {
  public static final int MAX_RESCHEDULES = 2;
  public static final String LOYALTY_CODE = "PAW10";
  private static final int LOYALTY_MIN_NIGHTS = 2;
  private static final int LOYALTY_MAX_DISCOUNT = 100_000;

  private StayRules() {
  }

  /** daysNotice = old check-in date - TODAY. Callers must reject negative values first. */
  public static int rescheduleFee(int totalPrice, long daysNotice) {
    if (daysNotice < 0) {
      throw new IllegalArgumentException("daysNotice must not be negative");
    }
    if (daysNotice >= 3) {
      return 0;
    }
    return percentOf(totalPrice, daysNotice == 0 ? 30 : 15);
  }

  /** Returns -1 when the code cannot be applied; a null or blank code means no discount. */
  public static int loyaltyDiscount(String code, int totalPrice, int nights) {
    String value = code == null ? "" : code.strip();
    if (value.isEmpty()) {
      return 0;
    }
    if (!LOYALTY_CODE.equals(value) || nights < LOYALTY_MIN_NIGHTS) {
      return -1;
    }
    return Math.min(percentOf(totalPrice, 10), LOYALTY_MAX_DISCOUNT);
  }

  private static int percentOf(int amount, int percent) {
    return (int) ((amount * (long) percent + 50) / 100);
  }
}
