package com.pawcare.service;

import com.pawcare.dto.DailyReport;
import com.pawcare.model.KennelType;
import com.pawcare.model.Stay;
import com.pawcare.model.StayStatus;
import com.pawcare.repository.StayRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReportService {
  private final StayRepository stayRepository;

  public ReportService(StayRepository stayRepository) {
    this.stayRepository = stayRepository;
  }

  @Transactional(readOnly = true)
  public DailyReport daily(String rawDate) {
    LocalDate date = InputParser.date(rawDate, "date");
    List<Stay> completed = stayRepository.findByCheckInDateAndStatus(date, StayStatus.COMPLETED);
    return new DailyReport(
        date,
        occupancy(date, KennelType.SMALL),
        occupancy(date, KennelType.LARGE),
        completed.size(),
        completed.stream().mapToLong(Stay::getTotalPrice).sum(),
        completed.stream().mapToLong(Stay::getTotalFee).sum(),
        completed.stream().mapToLong(Stay::getDiscount).sum(),
        completed.stream().mapToLong(stay -> stay.getFinalAmount() == null ? 0 : stay.getFinalAmount()).sum());
  }

  private DailyReport.Occupancy occupancy(LocalDate date, KennelType type) {
    long used = stayRepository.countByCheckInDateAndKennelTypeAndStatus(date, type, StayStatus.BOOKED);
    int total = CapacityGuard.MAX_PER_TYPE;
    return new DailyReport.Occupancy(used, Math.max(0, total - used), total);
  }
}
