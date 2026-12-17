package com.pawcare.service;

import com.pawcare.dto.CreateStayRequest;
import com.pawcare.dto.RescheduleResponse;
import com.pawcare.exception.ApiException;
import com.pawcare.model.KennelType;
import com.pawcare.model.RescheduleLog;
import com.pawcare.model.Stay;
import com.pawcare.model.StayStatus;
import com.pawcare.repository.RescheduleLogRepository;
import com.pawcare.repository.StayRepository;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(isolation = Isolation.READ_COMMITTED)
public class StayService {
  private final StayRepository stayRepository;
  private final CapacityGuard capacityGuard;
  private final RescheduleLogRepository logRepository;
  private final LocalDate today;

  public StayService(StayRepository stayRepository, CapacityGuard capacityGuard,
      RescheduleLogRepository logRepository, @Value("${pawcare.today}") String today) {
    this.stayRepository = stayRepository;
    this.capacityGuard = capacityGuard;
    this.logRepository = logRepository;
    this.today = LocalDate.parse(today);
  }

  @Transactional(readOnly = true)
  public List<Stay> search(String petName, String status) {
    String keyword = petName == null ? "" : petName.strip().toLowerCase(Locale.ROOT);
    StayStatus wanted = parseStatus(status);
    return stayRepository.findAll(Sort.by("id")).stream()
        .filter(stay -> wanted == null || stay.getStatus() == wanted)
        .filter(stay -> stay.getPetName().toLowerCase(Locale.ROOT).contains(keyword))
        .toList();
  }

  public Stay create(CreateStayRequest request) {
    String petName = InputParser.name(request.petName(), "petName");
    String ownerName = InputParser.name(request.ownerName(), "ownerName");
    KennelType kennelType = parseKennelType(request.kennelType());
    LocalDate checkInDate = InputParser.date(request.checkInDate(), "checkInDate");
    if (checkInDate.isBefore(today)) {
      throw ApiException.badRequest("checkInDate không được trước ngày hệ thống " + today);
    }
    if (!(request.nights() instanceof Integer nights) || nights < 1 || nights > 30) {
      throw ApiException.badRequest("nights phải là số nguyên từ 1 đến 30");
    }
    capacityGuard.requireFreeSlot(kennelType, checkInDate);
    return stayRepository.save(new Stay(petName, ownerName, kennelType, checkInDate, nights));
  }

  public Stay cancel(Long id) {
    Stay stay = lockBooked(id, "huỷ");
    stay.cancel();
    return stay;
  }

  public RescheduleResponse reschedule(Long id, String rawNewDate) {
    LocalDate newDate = InputParser.date(rawNewDate, "newCheckInDate");
    Stay stay = lockBooked(id, "đổi lịch");
    LocalDate oldDate = stay.getCheckInDate();
    long daysNotice = ChronoUnit.DAYS.between(today, oldDate);
    if (daysNotice < 0) {
      throw ApiException.conflict("Đơn #" + id + " đã quá ngày nhận chuồng, không thể đổi lịch");
    }
    if (newDate.equals(oldDate) || newDate.isBefore(today)) {
      throw ApiException.badRequest("Ngày mới phải khác ngày cũ và không trước " + today);
    }
    if (stay.getRescheduleCount() >= StayRules.MAX_RESCHEDULES) {
      throw ApiException.conflict("Đơn #" + id + " đã đổi lịch tối đa " + StayRules.MAX_RESCHEDULES + " lần");
    }
    capacityGuard.requireFreeSlot(stay.getKennelType(), newDate);

    int fee = StayRules.rescheduleFee(stay.getTotalPrice(), daysNotice);
    stay.reschedule(newDate, fee);
    logRepository.save(new RescheduleLog(id, oldDate, newDate, Math.toIntExact(daysNotice), fee, today));
    return new RescheduleResponse(stay, fee, logRepository.findByStayIdOrderByIdAsc(id));
  }

  public Stay complete(Long id, String loyaltyCode) {
    Stay stay = lockBooked(id, "hoàn tất");
    int discount = StayRules.loyaltyDiscount(loyaltyCode, stay.getTotalPrice(), stay.getNights());
    if (discount < 0) {
      throw ApiException.badRequest("Mã ưu đãi không hợp lệ hoặc đơn dưới 2 đêm");
    }
    stay.complete(discount);
    return stay;
  }

  @Transactional(readOnly = true)
  public List<RescheduleLog> history(Long id) {
    if (!stayRepository.existsById(id)) {
      throw ApiException.notFound("Không tìm thấy đơn #" + id);
    }
    return logRepository.findByStayIdOrderByIdAsc(id);
  }

  private Stay lockBooked(Long id, String action) {
    Stay stay = stayRepository.findByIdForUpdate(id)
        .orElseThrow(() -> ApiException.notFound("Không tìm thấy đơn #" + id));
    if (stay.getStatus() != StayStatus.BOOKED) {
      throw ApiException.conflict("Chỉ " + action + " được đơn BOOKED, đơn #" + id + " đang " + stay.getStatus());
    }
    return stay;
  }

  private static StayStatus parseStatus(String raw) {
    if (raw == null || raw.isEmpty()) {
      return null;
    }
    try {
      return StayStatus.valueOf(raw);
    } catch (IllegalArgumentException ex) {
      throw ApiException.badRequest("status phải là BOOKED, CANCELLED hoặc COMPLETED");
    }
  }

  private static KennelType parseKennelType(String raw) {
    for (KennelType type : KennelType.values()) {
      if (type.name().equals(raw)) {
        return type;
      }
    }
    throw ApiException.badRequest("kennelType phải là SMALL hoặc LARGE");
  }
}
